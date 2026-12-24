import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { hint, row } from "@/components/ui";
import { getStatsData } from "@/lib/cached";
import { isEventFinished } from "@/lib/events";
import { formatDateShort, toVnDateString } from "@/lib/dates";

export const metadata = {
  title: "Thống kê — Bóng Rổ Chủ Nhật",
};

// Theo luật: vắng liên tục từ mốc này trở lên thì cần cân nhắc tạm ẩn khỏi nhóm.
const INACTIVE_THRESHOLD_SESSIONS = 4;

export default async function StatsPage() {
  await connection();
  const { allEvents, goingVotes, allMembers } = await getStatsData();

  // Chỉ tính các buổi đã diễn ra xong và không bị hủy
  const finished = allEvents
    .filter((e) => e.status !== "cancelled" && isEventFinished(e))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const finishedIds = new Set(finished.map((e) => e.id));
  const playedVotes = goingVotes.filter((v) => finishedIds.has(v.eventId));

  const perMember = new Map<number, { sessions: number }>();
  const lastPlayedByMember = new Map<number, string>();
  const eventById = new Map(finished.map((e) => [e.id, e]));
  for (const v of playedVotes) {
    const entry = perMember.get(v.memberId) ?? { sessions: 0 };
    entry.sessions += 1;
    perMember.set(v.memberId, entry);

    const ev = eventById.get(v.eventId);
    if (!ev) continue;
    const cur = lastPlayedByMember.get(v.memberId);
    if (!cur || ev.eventDate > cur) lastPlayedByMember.set(v.memberId, ev.eventDate);
  }

  // Bảng vàng chuyên cần: xếp theo tổng số buổi tham gia, kèm lần cuối tham
  // gia + số buổi vắng liên tục tính từ đó, để xét luật vắng 4 buổi liên tục.
  const ranked = allMembers
    .filter((m) => m.active)
    .map((m) => {
      const entry = perMember.get(m.id) ?? { sessions: 0 };
      const joinedDate = toVnDateString(new Date(m.createdAt));
      // Chỉ tính các buổi từ lúc thành viên tham gia nhóm trở đi.
      const eligible = finished.filter((e) => e.eventDate >= joinedDate);
      const lastPlayed = lastPlayedByMember.get(m.id) ?? null;
      const missed = lastPlayed
        ? eligible.filter((e) => e.eventDate > lastPlayed)
        : eligible;
      return {
        id: m.id,
        name: m.name,
        sessions: entry.sessions,
        lastPlayed,
        missedCount: missed.length,
      };
    })
    .sort((a, b) => b.sessions - a.sessions || a.name.localeCompare(b.name));

  // Cùng số buổi tham gia thì cùng hạng, mốc điểm kế tiếp xuống đúng 1 hạng
  // (VD: 1, 1, 2, 3) — nhờ vậy bảng luôn có đủ hạng 1/2/3, dù nhiều người
  // đồng hạng nhất thì vẫn còn hạng nhì và hạng ba.
  let prevSessions: number | null = null;
  let rank = 0;
  const leaderboard = ranked.map((m) => {
    if (m.sessions !== prevSessions) rank += 1;
    prevSessions = m.sessions;
    return { ...m, rank };
  });

  return (
    <div>
      <PageHeader
        title="Chuyên cần"
        text={
          <>
            Vắng liên tiếp từ {INACTIVE_THRESHOLD_SESSIONS} buổi sẽ được cân nhắc tạm ẩn khỏi
            nhóm. Bằng số buổi thì đồng hạng.{" "}
            <Link
              href="/rules"
              className="font-bold text-ink underline decoration-ink/30 underline-offset-2"
            >
              Xem luật
            </Link>
          </>
        }
      />
      {leaderboard.length === 0 && <p className={hint}>Chưa có dữ liệu.</p>}
      <ol>
        {leaderboard.map((m) => (
          <li key={m.id} className={`${row} min-h-[62px]`}>
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold tabular-nums ${
                m.sessions > 0 && m.rank === 1
                  ? "bg-brand text-white"
                  : m.sessions > 0 && m.rank <= 3
                    ? "bg-brand-soft text-brand-dark"
                    : "bg-ink/6 text-ink/65"
              }`}
            >
              {m.rank}
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
              {m.name}
              <span className="block text-[13px] font-medium text-ink/65">
                {m.lastPlayed
                  ? `Gần nhất ${formatDateShort(m.lastPlayed)}`
                  : "Chưa từng tham gia"}
                {m.missedCount >= 2 && (
                  <span
                    className={`block font-bold ${
                      m.missedCount >= INACTIVE_THRESHOLD_SESSIONS
                        ? "text-danger"
                        : "text-amber"
                    }`}
                  >
                    Vắng {m.missedCount} buổi liên tiếp
                  </span>
                )}
              </span>
            </span>
            <span className="shrink-0 text-[15px] font-extrabold tabular-nums">
              {m.sessions} buổi
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
