import Link from "next/link";
import { notFound } from "next/navigation";
import { LoginPrompt } from "@/components/LoginPrompt";
import {
  PaymentSection,
  type PaymentRowClient,
} from "@/components/PaymentSection";
import { VoteLockNotice } from "@/components/VoteLockNotice";
import { VotePanel } from "@/components/VotePanel";
import { googleCalendarUrl } from "@/lib/calendar";
import { formatDateVN, voteDeadlineLabel } from "@/lib/dates";
import {
  getEventById,
  getEventVotes,
  isEventFinished,
  voteLockState,
} from "@/lib/events";
import { bankInfoFromHost, getEffectiveHost } from "@/lib/hostProfiles";
import { getCurrentMember } from "@/lib/memberAuth";
import { formatVND, perPersonAmount } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/status";
import { BANK_APPS, vietQrDeepLink, vietQrUrl } from "@/lib/vietqr";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, me, settings] = await Promise.all([
    getEventById(Number(id)),
    getCurrentMember(),
    getSettings(),
  ]);
  if (!event) notFound();

  // Buổi đã chốt tiền -> hiện QR chuyển khoản ngay tại trang này
  const payable =
    (event.status === "settled" || event.status === "completed") &&
    event.totalCost != null;
  const [data, host] = await Promise.all([
    getEventVotes(event),
    payable ? getEffectiveHost(event.hostId, settings.defaultHostId) : null,
  ]);
  const going = data.rows.filter((r) => r.going === true);
  const myRow = me ? (data.rows.find((r) => r.member.id === me.id) ?? null) : null;
  const per = event.totalCost
    ? perPersonAmount(event.totalCost, data.headCount)
    : 0;
  // Buổi chưa diễn ra và còn mở -> cho vote trước ngay tại đây
  const votable = event.status === "open" && !isEventFinished(event);
  const lock = voteLockState(event);

  let paymentRows: PaymentRowClient[] = [];
  let bankLine: string | null = null;
  if (payable) {
    const bank = host ? bankInfoFromHost(host) : null;
    bankLine = bank
      ? `CK: ${bank.bankCode} ${bank.accountNo} (${bank.accountName})`
      : null;
    paymentRows = going.map((r) => {
      const amount = per * (1 + r.guests);
      const addInfo = `BongRo ${event.eventDate} ${r.member.name}`;
      return {
        memberId: r.member.id,
        name: r.member.name,
        guests: r.guests,
        amountLabel: formatVND(amount),
        transferred: r.transferred,
        paid: r.paid,
        qrUrl: bank ? vietQrUrl(bank, amount, addInfo) : null,
        bankDeepLinks: bank
          ? BANK_APPS.map((app) => ({
              label: app.label,
              href: vietQrDeepLink(bank, app.id, amount, addInfo),
              logo: app.logo,
              color: app.color,
            }))
          : [],
      };
    });
  }

  return (
    <div>
      <Link
        href="/history"
        className="mb-3.5 inline-block text-[13px] font-bold text-ink/50"
      >
        ← Lịch sử
      </Link>
      <div className="rounded-2xl border border-ink/8 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[19px] font-extrabold text-ink">
            {formatDateVN(event.eventDate)}
          </h1>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE[event.status]}`}
          >
            {STATUS_LABEL[event.status]}
          </span>
        </div>
        <p className="mt-1 text-[13px] font-semibold text-ink/60">
          ⏰ {event.startTime}–{event.endTime}
        </p>
        {event.status === "cancelled" && (
          <p className="mt-2 text-[13px] font-bold text-ink/45">
            ⚠️ Buổi này đã hủy
          </p>
        )}
        {event.note && (
          <p className="mt-2 text-[12.5px] text-ink/55">📝 {event.note}</p>
        )}
        {event.totalCost != null && (
          <p className="mt-2 text-[13px] font-semibold text-ink/65">
            Tổng chi <b className="text-ink">{formatVND(event.totalCost)}</b>{" "}
            / {data.headCount} người ={" "}
            <b className="text-ink">{formatVND(per)}</b>/người
          </p>
        )}
        {votable && (
          <div className="mt-3 flex gap-2">
            <a
              href={googleCalendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-[12px] font-bold text-ink/70 transition hover:border-ink/30"
            >
              📅 Thêm vào Google Calendar
            </a>
          </div>
        )}
      </div>

      {payable && (
        <div className="mt-3.5">
          <h2 className="mb-2 text-[15px] font-extrabold text-ink">
            💸 Tiền sân
          </h2>
          <PaymentSection
            rows={paymentRows}
            me={
              me
                ? (paymentRows.find((r) => r.memberId === me.id) ?? null)
                : null
            }
            totalLabel={formatVND(event.totalCost ?? 0)}
            perPersonLabel={formatVND(per)}
            bankLine={bankLine}
            eventId={event.id}
          />
        </div>
      )}

      {votable && lock.reason === "deadline" && (
        <VoteLockNotice deadlineLabel={voteDeadlineLabel(event.eventDate)} />
      )}

      {votable && (
        <div className="mt-3.5">
          {me ? (
            <VotePanel
              eventId={event.id}
              me={{
                memberId: me.id,
                name: me.name,
                going: myRow?.going ?? null,
                guests: myRow?.guests ?? 0,
                guestNames: myRow?.guestNames ?? null,
              }}
              locked={lock.locked}
              lockedMessage={lock.message}
              deadlineLabel={voteDeadlineLabel(event.eventDate)}
            />
          ) : (
            <LoginPrompt next={`/events/${event.id}`} />
          )}
        </div>
      )}

      <div className="mt-3.5 rounded-2xl border border-ink/8 bg-white p-4">
        <h2 className="mb-2 text-[14px] font-extrabold text-ink">
          Người đi ({data.headCount})
        </h2>
        {going.length === 0 && (
          <p className="text-[13px] font-semibold text-ink/50">
            Không có ai tham gia.
          </p>
        )}
        <div>
          {going.map((r) => (
            <div
              key={r.member.id}
              className="flex items-center justify-between border-b border-ink/6 py-2 last:border-b-0"
            >
              <span className="text-[13.5px] font-semibold text-ink">
                {r.member.name}
                {r.guests > 0 && (
                  <span className="font-medium text-ink/50">
                    {" "}
                    (+{r.guests} khách
                    {r.guestNames ? `: ${r.guestNames}` : ""})
                  </span>
                )}
              </span>
              {(event.status === "settled" ||
                event.status === "completed") &&
                event.totalCost != null &&
                (r.paid ? (
                  <span className="rounded-full bg-success-bg px-2.5 py-1 text-[11px] font-bold text-success">
                    Đã nhận ✓
                  </span>
                ) : r.transferred ? (
                  <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700">
                    Đã chuyển
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-bg px-2.5 py-1 text-[11px] font-bold text-amber">
                    Chưa chuyển
                  </span>
                ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
