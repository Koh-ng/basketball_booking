import Link from "next/link";
import { connection } from "next/server";
import { AttendanceList } from "@/components/AttendanceList";
import { EventHero, shortDate } from "@/components/EventHero";
import { Icon } from "@/components/Icon";
import { LoginPrompt } from "@/components/LoginPrompt";
import { VoteLockNotice } from "@/components/VoteLockNotice";
import { VotePanel } from "@/components/VotePanel";
import { getHomeData, getViewer } from "@/lib/cached";
import { formatDateShort, voteDeadlineShort } from "@/lib/dates";
import { voteLockState, type EventWithVotes, type VoteRow } from "@/lib/events";
import { formatVND, perPersonAmount } from "@/lib/money";

/** Nhắc tiền buổi vừa rồi. Còn thiếu thì nổi bật, không thì chỉ là một hàng. */
function PaymentLink({ data, mine }: { data: EventWithVotes; mine: VoteRow | null }) {
  const { event } = data;
  const owes = mine?.going && !mine.paid;
  const due = owes && !mine.transferred;
  const amount =
    perPersonAmount(event.totalCost ?? 0, data.headCount) * (1 + (mine?.guests ?? 0));
  return (
    <Link
      href={`/events/${event.id}`}
      className={`flex min-h-14 items-center gap-3 transition active:opacity-70 ${
        due ? "mb-3 rounded-2xl bg-amber-bg px-4 py-3" : "border-b border-ink/10 py-2"
      }`}
    >
      <Icon name="wallet" className={due ? "text-amber" : ""} />
      <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
        {due ? `Bạn còn ${formatVND(amount)} tiền sân` : "Tiền sân"}
        <span className="block text-[13px] font-medium text-ink/65">
          {shortDate(event.eventDate)}
          {owes && !due && `, ${formatVND(amount)} đang chờ xác nhận`}
        </span>
      </span>
      {due ? (
        <span className="text-[14px] font-extrabold text-brand-dark">Chuyển</span>
      ) : (
        <Icon name="chevron-right" size={18} className="text-ink/65" />
      )}
    </Link>
  );
}

export default async function HomePage() {
  await connection();
  const [{ upcoming, later, payable }, me] = await Promise.all([
    getHomeData(),
    getViewer(),
  ]);
  const rowOf = (data: EventWithVotes | null) =>
    (me && data?.rows.find((r) => r.member.id === me.id)) || null;
  const myRow = rowOf(upcoming);
  const myPayment = rowOf(payable);
  const due = !!myPayment?.going && !myPayment.paid && !myPayment.transferred;
  const futureEvents = later.filter((e) => e.status === "open");
  const lock = upcoming ? voteLockState(upcoming.event) : null;
  const deadline = upcoming ? voteDeadlineShort(upcoming.event.eventDate) : "";

  return (
    <div>
      {payable && due && <PaymentLink data={payable} mine={myPayment} />}

      {upcoming && (
        <>
          <EventHero event={upcoming.event} />
          {lock?.reason === "deadline" && <VoteLockNotice deadlineLabel={deadline} />}
          {upcoming.event.status !== "cancelled" && (
            <div className="mt-3.5">
              {me ? (
                <VotePanel
                  eventId={upcoming.event.id}
                  me={{
                    memberId: me.id,
                    name: me.name,
                    going: myRow?.going ?? null,
                    guests: myRow?.guests ?? 0,
                    guestNames: myRow?.guestNames ?? null,
                  }}
                  locked={lock?.locked ?? false}
                  lockedMessage={lock?.reason === "deadline" ? null : lock?.message}
                  deadlineLabel={deadline}
                />
              ) : (
                !lock?.locked && <LoginPrompt next="/" />
              )}
            </div>
          )}
          <AttendanceList data={upcoming} showOthers />
        </>
      )}

      {futureEvents.length > 0 && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 border-b border-ink/10 py-1.5">
          <h2 className="text-[15px] font-bold text-ink">Vote trước buổi sau</h2>
          <div className="flex flex-wrap gap-1.5">
            {futureEvents.map((e) => (
              <Link
                key={e.id}
                href={`/events/${e.id}`}
                aria-label={`Vote buổi ${shortDate(e.eventDate)}`}
                className="flex min-h-11 items-center rounded-xl bg-brand-soft px-3.5 text-[14px] font-extrabold text-brand-dark transition active:scale-95"
              >
                {formatDateShort(e.eventDate)}
              </Link>
            ))}
          </div>
        </div>
      )}

      {payable && !due && <PaymentLink data={payable} mine={myPayment} />}
    </div>
  );
}
