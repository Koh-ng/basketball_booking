import { updateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { db } from "@/db";
import {
  events,
  hostProfiles,
  members,
  votes,
  type Event,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { addDays, upcomingSunday, vnToday } from "./dates";
import {
  buildEventVotes,
  getUpcomingEvent,
  isEventFinished,
  listEventsSummary,
  selectEventVotes,
  type EventWithVotes,
} from "./events";
import { readMemberId } from "./memberAuth";
import { getSettings } from "./settings";

/**
 * Bản đọc có cache cho các trang công khai, để mở trang không phải chờ DB
 * (Neon tự ngủ khi không ai dùng, đánh thức lại khá lâu). Server action,
 * trang Quản lý và cron vẫn đọc thẳng DB qua lib/events.
 *
 * Mọi chỗ ghi DB phải gọi `expirePublicData()` (server action) hoặc
 * `revalidateTag(PUBLIC_DATA_TAG, { expire: 0 })` (route handler).
 */
export const PUBLIC_DATA_TAG = "public-data";

export function expirePublicData() {
  updateTag(PUBLIC_DATA_TAG);
}

function cached<A extends unknown[], R>(
  name: string,
  load: (...args: A) => Promise<R>,
) {
  // Hết hạn thì trả bản cũ ngay rồi làm mới ngầm. Khoá theo deployment vì
  // migration có thể đổi dữ liệu.
  return unstable_cache(
    load,
    [name, process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
    { tags: [PUBLIC_DATA_TAG], revalidate: 60 },
  );
}

/** Cache lưu dạng JSON nên Date thành chuỗi — dựng lại cho đúng kiểu Event. */
function reviveEvent(ev: Event): Event {
  return { ...ev, createdAt: new Date(ev.createdAt) };
}

const loadMembers = cached("members", async () => {
  const rows = await db.select().from(members).orderBy(members.name);
  // Không đưa pinHash vào cache.
  return rows.map((m) => ({
    id: m.id,
    name: m.name,
    active: m.active,
    usesDefaultPin: m.pinHash === null,
    createdAt: m.createdAt.toISOString(),
  }));
});
const loadEvents = cached("events", () =>
  db.select().from(events).orderBy(events.eventDate),
);
const loadEventVotes = cached("event-votes", selectEventVotes);
const loadGoingVotes = cached("going-votes", () =>
  db
    .select({ eventId: votes.eventId, memberId: votes.memberId })
    .from(votes)
    .where(eq(votes.going, true)),
);
const loadSummary = cached("events-summary", listEventsSummary);
const loadHosts = cached("hosts", () =>
  db
    .select({
      id: hostProfiles.id,
      bankCode: hostProfiles.bankCode,
      bankAccountNo: hostProfiles.bankAccountNo,
      bankAccountName: hostProfiles.bankAccountName,
    })
    .from(hostProfiles),
);
const loadDefaultHostId = cached(
  "default-host",
  async () => (await getSettings()).defaultHostId,
);

export const getCachedMembers = cache(loadMembers);
export type CachedMember = Awaited<ReturnType<typeof loadMembers>>[number];

const getCachedEvents = cache(async () => (await loadEvents()).map(reviveEvent));

/** Thành viên đang đăng nhập, chỉ để hiển thị — action dùng getCurrentMember. */
export const getViewer = cache(async (): Promise<CachedMember | null> => {
  const id = await readMemberId();
  if (!id) return null;
  return (await getCachedMembers()).find((m) => m.id === id) ?? null;
});

async function getCachedEventVotes(event: Event): Promise<EventWithVotes> {
  const [allMembers, eventVotes] = await Promise.all([
    getCachedMembers(),
    loadEventVotes(event.id),
  ]);
  return buildEventVotes(event, allMembers, eventVotes);
}

/** Dữ liệu trang chủ: buổi sắp tới, các buổi sau đó, và buổi vừa rồi nếu đã chốt tiền. */
export async function getHomeData() {
  const all = await getCachedEvents();
  const sunday = upcomingSunday();
  const byDate = (date: string) => all.find((e) => e.eventDate === date);
  let upcoming = byDate(sunday);
  if (upcoming && isEventFinished(upcoming)) {
    upcoming = byDate(addDays(sunday, 7));
  }
  // Chưa có buổi (VD cron chưa chạy) thì để bản đọc thẳng DB tự tạo.
  const event = upcoming ?? (await getUpcomingEvent());
  const today = vnToday();
  const past =
    all.findLast((e) => e.eventDate <= today && isEventFinished(e)) ?? null;
  // Buổi vừa rồi đã chốt tiền -> trang chủ nhắc người còn thiếu.
  const payable =
    past &&
    (past.status === "settled" || past.status === "completed") &&
    past.totalCost != null;
  const [upcomingVotes, payableVotes] = await Promise.all([
    event ? getCachedEventVotes(event) : null,
    payable ? getCachedEventVotes(past) : null,
  ]);
  return {
    upcoming: upcomingVotes,
    later: event ? all.filter((e) => e.eventDate > event.eventDate) : [],
    payable: payableVotes,
  };
}

export async function getEventPageData(id: number) {
  const [all, hosts, defaultHostId] = await Promise.all([
    getCachedEvents(),
    loadHosts(),
    loadDefaultHostId(),
  ]);
  const event = all.find((e) => e.id === id);
  if (!event) return null;
  const hostId = event.hostId ?? Number(defaultHostId);
  return {
    data: await getCachedEventVotes(event),
    host: hosts.find((h) => h.id === hostId) ?? null,
  };
}

export async function getHistoryData() {
  return (await loadSummary()).map((r) => ({
    ...r,
    event: reviveEvent(r.event),
  }));
}

export async function getStatsData() {
  const [allEvents, goingVotes, allMembers] = await Promise.all([
    getCachedEvents(),
    loadGoingVotes(),
    getCachedMembers(),
  ]);
  return { allEvents, goingVotes, allMembers };
}
