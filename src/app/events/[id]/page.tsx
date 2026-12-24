import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AttendanceList } from "@/components/AttendanceList";
import { EventHero, shortDate } from "@/components/EventHero";
import { LoginPrompt } from "@/components/LoginPrompt";
import { BackLink, PageHeader } from "@/components/PageHeader";
import {
  PaymentSection,
  type PaymentRowClient,
} from "@/components/PaymentSection";
import { VoteLockNotice } from "@/components/VoteLockNotice";
import { VotePanel } from "@/components/VotePanel";
import { getEventPageData, getViewer } from "@/lib/cached";
import { voteDeadlineShort } from "@/lib/dates";
import { isEventFinished, voteLockState } from "@/lib/events";
import { bankInfoFromHost } from "@/lib/hostProfiles";
import { formatVND, perPersonAmount } from "@/lib/money";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/status";
import { BANK_APPS, vietQrDeepLink, vietQrUrl } from "@/lib/vietqr";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connection();
  const [found, me] = await Promise.all([
    getEventPageData(Number(id)),
    getViewer(),
  ]);
  if (!found) notFound();
  const { data, host } = found;
  const { event } = data;

  // Buổi đã chốt tiền -> hiện QR chuyển khoản ngay tại trang này
  const payable =
    (event.status === "settled" || event.status === "completed") &&
    event.totalCost != null;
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
      ? `${bank.bankCode} ${bank.accountNo} · ${bank.accountName}`
      : null;
    paymentRows = going.map((r) => {
      const amount = per * (1 + r.guests);
      const addInfo = `BongRo ${event.eventDate} ${r.member.name}`;
      return {
        memberId: r.member.id,
        name: r.member.name,
        guests: r.guests,
        guestNames: r.guestNames,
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

  const back = { href: "/history", label: "Lịch sử" };

  if (votable) {
    return (
      <div>
        <BackLink {...back} />
        <EventHero event={event} />
        {lock.reason === "deadline" && (
          <VoteLockNotice deadlineLabel={voteDeadlineShort(event.eventDate)} />
        )}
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
              lockedMessage={lock.reason === "deadline" ? null : lock.message}
              deadlineLabel={voteDeadlineShort(event.eventDate)}
            />
          ) : (
            !lock.locked && <LoginPrompt next={`/events/${event.id}`} />
          )}
        </div>
        <AttendanceList data={data} showOthers />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        back={back}
        title={shortDate(event.eventDate)}
        text={
          <>
            {event.startTime} – {event.endTime}
            {event.note && <span className="block">{event.note}</span>}
          </>
        }
      >
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold ${STATUS_BADGE[event.status]}`}
        >
          {STATUS_LABEL[event.status]}
        </span>
      </PageHeader>

      {payable ? (
        <PaymentSection
          rows={paymentRows}
          me={me ? (paymentRows.find((r) => r.memberId === me.id) ?? null) : null}
          loggedIn={!!me}
          totalLabel={formatVND(event.totalCost ?? 0)}
          perPersonLabel={formatVND(per)}
          headCount={data.headCount}
          bankLine={bankLine}
          eventId={event.id}
        />
      ) : (
        <AttendanceList data={data} showOthers={false} />
      )}
    </div>
  );
}
