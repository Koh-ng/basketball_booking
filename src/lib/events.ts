import { db } from "@/db";
import {
  events,
  members,
  votes,
  type Event,
  type Member,
  type Vote,
} from "@/db/schema";
import { and, desc, eq, inArray, lt, lte, sql } from "drizzle-orm";
import {
  addDays,
  isPastVoteDeadline,
  remainingSundaysOfMonth,
  upcomingSunday,
  vnTimeHM,
  vnToday,
  VOTE_LOCK_TIME,
} from "./dates";
import { perPersonAmount } from "./money";

/** Dưới số người này thì thứ 7 tự hủy buổi Chủ nhật. */
export const MIN_PLAYERS = 8;

/** Phần thông tin thành viên đủ để hiển thị — không kéo theo pinHash. */
export type MemberInfo = Pick<Member, "id" | "name" | "active">;

export type VoteRow = {
  member: MemberInfo;
  going: boolean | null; // null = chưa vote
  guests: number; // số khách đi kèm
  guestNames: string | null; // tên khách (không bắt buộc)
  transferred: boolean;
  paid: boolean;
};

export type EventWithVotes = {
  event: Event;
  rows: VoteRow[];
  goingCount: number; // số thành viên chốt đi
  guestCount: number; // tổng số khách đi kèm
  headCount: number; // goingCount + guestCount
};

/** Đảm bảo tồn tại buổi cho mọi Chủ nhật còn lại trong tháng (idempotent). */
export async function ensureMonthEvents(): Promise<void> {
  await db
    .insert(events)
    .values(remainingSundaysOfMonth().map((eventDate) => ({ eventDate })))
    .onConflictDoNothing({ target: events.eventDate });
}

/**
 * Buổi đã kết thúc chưa, theo giờ thực tế VN:
 * ngày đã qua, hoặc hôm nay nhưng đã quá giờ kết thúc.
 */
export function isEventFinished(ev: Event): boolean {
  const today = vnToday();
  if (ev.eventDate < today) return true;
  return ev.eventDate === today && vnTimeHM() >= ev.endTime;
}

/** Buổi đã chốt tiền -> vote cũng đóng luôn. */
function isMoneySettled(ev: Event): boolean {
  return ev.status === "settled" || ev.status === "completed";
}

/** Vì sao vote bị khoá — `deadline` là khoá theo giờ, còn lại là do buổi. */
export type VoteLockReason = "cancelled" | "settled" | "deadline";

export type VoteLockState = {
  locked: boolean;
  reason: VoteLockReason | null;
  message: string | null;
};

/**
 * Vote còn mở không, kèm lý do để hiển thị cho thành viên khi đã khoá.
 * Vote khoá từ 12h trưa thứ 5 trước buổi chơi trở đi — ai vote đi mà không đi
 * thì vẫn tính và đóng tiền như thường; đổi ý sau đó thì nhắn lên group.
 */
export function voteLockState(ev: Event): VoteLockState {
  if (ev.status === "cancelled") {
    return {
      locked: true,
      reason: "cancelled",
      message: "Buổi này đã hủy, không vote được nữa.",
    };
  }
  if (isMoneySettled(ev)) {
    return {
      locked: true,
      reason: "settled",
      message: "Buổi này đã chốt tiền, không vote được nữa.",
    };
  }
  if (isPastVoteDeadline(ev.eventDate)) {
    return {
      locked: true,
      reason: "deadline",
      message:
        `Vote đã khoá lúc ${VOTE_LOCK_TIME.replace(":00", "h")} trưa thứ 5 ` +
        `trước buổi chơi. Nếu bạn đi được hoặc đổi ý sau đó, vui lòng nhắn ` +
        `lên group nhé.`,
    };
  }
  return { locked: false, reason: null, message: null };
}

export async function getUpcomingEvent(): Promise<Event | null> {
  const date = upcomingSunday();
  const rows = await db
    .select()
    .from(events)
    .where(eq(events.eventDate, date))
    .limit(1);
  const ev = rows[0] ?? null;
  // Cron tạo sẵn buổi mỗi sáng; chỉ ghi DB khi lỡ thiếu (VD cron chưa chạy).
  if (!ev) {
    await ensureMonthEvents();
    const created = await db
      .select()
      .from(events)
      .where(eq(events.eventDate, date))
      .limit(1);
    return created[0] ?? null;
  }
  // Buổi hôm nay đã đá xong -> buổi sắp tới là Chủ nhật tuần sau
  if (ev && isEventFinished(ev)) {
    const nextDate = addDays(date, 7);
    await db
      .insert(events)
      .values({ eventDate: nextDate })
      .onConflictDoNothing({ target: events.eventDate });
    const next = await db
      .select()
      .from(events)
      .where(eq(events.eventDate, nextDate))
      .limit(1);
    return next[0] ?? null;
  }
  return ev;
}

/** Buổi gần nhất đã kết thúc (để chốt tiền / nhắc chuyển khoản). */
export async function getLatestPastEvent(): Promise<Event | null> {
  const rows = await db
    .select()
    .from(events)
    .where(lte(events.eventDate, vnToday()))
    .orderBy(desc(events.eventDate))
    .limit(2);
  return rows.find(isEventFinished) ?? null;
}

export async function getEventById(id: number): Promise<Event | null> {
  const rows = await db.select().from(events).where(eq(events.id, id)).limit(1);
  return rows[0] ?? null;
}

const voteColumns = {
  eventId: votes.eventId,
  memberId: votes.memberId,
  going: votes.going,
  guests: votes.guests,
  guestNames: votes.guestNames,
  transferred: votes.transferred,
  paid: votes.paid,
};

type EventVote = Pick<Vote, keyof typeof voteColumns>;

function selectMembers(): Promise<MemberInfo[]> {
  return db
    .select({ id: members.id, name: members.name, active: members.active })
    .from(members)
    .orderBy(members.name);
}

export async function selectEventVotes(eventId: number): Promise<EventVote[]> {
  return db.select(voteColumns).from(votes).where(eq(votes.eventId, eventId));
}

export async function getEventVotes(event: Event): Promise<EventWithVotes> {
  const [allMembers, eventVotes] = await Promise.all([
    selectMembers(),
    selectEventVotes(event.id),
  ]);
  return buildEventVotes(event, allMembers, eventVotes);
}

/**
 * Ghép danh sách thành viên active với vote của họ cho 1 buổi.
 * Thành viên đã nghỉ (inactive) vẫn hiện nếu họ có vote trong buổi đó.
 */
export function buildEventVotes(
  event: Event,
  allMembers: MemberInfo[],
  eventVotes: EventVote[],
): EventWithVotes {
  const voteByMember = new Map(eventVotes.map((v) => [v.memberId, v]));
  const rows: VoteRow[] = allMembers
    .filter((m) => m.active || voteByMember.has(m.id))
    .map((m) => {
      const v = voteByMember.get(m.id);
      return {
        member: { id: m.id, name: m.name, active: m.active },
        going: v ? v.going : null,
        guests: v?.going ? v.guests : 0,
        guestNames: v?.going ? v.guestNames : null,
        transferred: v?.transferred ?? false,
        paid: v?.paid ?? false,
      };
    });
  const goingCount = rows.filter((r) => r.going === true).length;
  const guestCount = rows.reduce((sum, r) => sum + r.guests, 0);
  return {
    event,
    rows,
    goingCount,
    guestCount,
    headCount: goingCount + guestCount,
  };
}

export async function castVote(
  eventId: number,
  memberId: number,
  going: boolean,
  guests: number,
  guestNames: string | null,
) {
  await db
    .insert(votes)
    .values({ eventId, memberId, going, guests, guestNames })
    .onConflictDoUpdate({
      target: [votes.eventId, votes.memberId],
      set: { going, guests, guestNames, updatedAt: new Date() },
    });
}

export type MemberDebt = {
  member: MemberInfo;
  total: number;
  items: { eventId: number; eventDate: string; amount: number }[];
};

/**
 * Công nợ: tiền chưa chuyển của từng người, gộp từ mọi buổi đã chốt tiền.
 */
export async function getOutstandingDebts(): Promise<MemberDebt[]> {
  const isSettled = inArray(events.status, ["settled", "completed"]);
  const [settled, allMembers, settledVotes] = await Promise.all([
    db.select().from(events).where(isSettled).orderBy(desc(events.eventDate)),
    selectMembers(),
    db
      .select(voteColumns)
      .from(votes)
      .innerJoin(events, eq(votes.eventId, events.id))
      .where(isSettled),
  ]);
  const votesByEvent = Map.groupBy(settledVotes, (v) => v.eventId);
  const byMember = new Map<number, MemberDebt>();
  for (const ev of settled) {
    if (!ev.totalCost) continue;
    const data = buildEventVotes(ev, allMembers, votesByEvent.get(ev.id) ?? []);
    const per = perPersonAmount(ev.totalCost, data.headCount);
    for (const r of data.rows) {
      if (r.going !== true || r.paid) continue;
      const amount = per * (1 + r.guests);
      const entry = byMember.get(r.member.id) ?? {
        member: r.member,
        total: 0,
        items: [],
      };
      entry.total += amount;
      entry.items.push({
        eventId: ev.id,
        eventDate: ev.eventDate,
        amount,
      });
      byMember.set(r.member.id, entry);
    }
  }
  return [...byMember.values()].sort((a, b) => b.total - a.total);
}

/**
 * Admin xác nhận đã nhận tiền (hoặc bỏ xác nhận). Không đụng vào `transferred`
 * — đó là cờ riêng của thành viên — nên admin tick "Đã nhận" được kể cả khi
 * thành viên chưa bấm "Đã chuyển", và bỏ tick thì trạng thái quay lại đúng
 * những gì thành viên đã tự báo.
 */
export async function setPaid(eventId: number, memberId: number, paid: boolean) {
  await db
    .update(votes)
    .set({ paid, paidAt: paid ? new Date() : null })
    .where(and(eq(votes.eventId, eventId), eq(votes.memberId, memberId)));
}

/** Thành viên tự xác nhận đã chuyển khoản; chỉ admin mới xác nhận đã nhận. */
export async function markTransferred(eventId: number, memberId: number) {
  await db
    .update(votes)
    .set({ transferred: true, transferredAt: new Date() })
    .where(
      and(
        eq(votes.eventId, eventId),
        eq(votes.memberId, memberId),
        eq(votes.going, true),
        eq(votes.paid, false),
      ),
    );
}

export async function listEvents(): Promise<Event[]> {
  return db.select().from(events).orderBy(desc(events.eventDate));
}

/** Tự hủy buổi (dùng cho cron thứ 7 khi không đủ người). */
export async function autoCancelEvent(ev: Event, headCount: number) {
  const reason = `Tự hủy do không đủ người (${headCount}/${MIN_PLAYERS})`;
  await db
    .update(events)
    .set({ status: "cancelled", note: ev.note ? `${ev.note} · ${reason}` : reason })
    .where(eq(events.id, ev.id));
}

export type EventSummary = {
  event: Event;
  goingCount: number;
  guestCount: number;
  paidCount: number;
};

/** Danh sách mọi buổi kèm số liệu tổng hợp — dùng cho trang Lịch sử và Admin. */
export async function listEventsSummary(): Promise<EventSummary[]> {
  return db
    .select({
      event: events,
      goingCount: sql<number>`count(*) filter (where ${votes.going})`.mapWith(
        Number,
      ),
      guestCount:
        sql<number>`coalesce(sum(${votes.guests}) filter (where ${votes.going}), 0)`.mapWith(
          Number,
        ),
      paidCount:
        sql<number>`count(*) filter (where ${votes.going} and ${votes.paid})`.mapWith(
          Number,
        ),
    })
    .from(events)
    .leftJoin(votes, eq(votes.eventId, events.id))
    .groupBy(events.id)
    .orderBy(desc(events.eventDate));
}

/** Xoá vĩnh viễn các buổi đã hủy quá 30 ngày. Trả về số buổi đã xoá. */
export async function deleteOldCancelledEvents(): Promise<number> {
  const cutoff = addDays(vnToday(), -30);
  const deleted = await db
    .delete(events)
    .where(and(eq(events.status, "cancelled"), lt(events.eventDate, cutoff)))
    .returning({ id: events.id });
  return deleted.length;
}
