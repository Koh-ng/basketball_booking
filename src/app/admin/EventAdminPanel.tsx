import { CollapsibleSection } from "@/components/CollapsibleSection";
import { ConfirmButton } from "@/components/ConfirmButton";
import { CopyButton } from "@/components/CopyButton";
import { shortDate } from "@/components/EventHero";
import { Icon } from "@/components/Icon";
import { guestLabel } from "@/components/StatusText";
import { btnPlain, btnPrimary, btnSmall, card, field, hint, label, row } from "@/components/ui";
import type { BankTransaction } from "@/db/schema";
import type { EventWithVotes, VoteRow } from "@/lib/events";
import type { HostProfile } from "@/lib/hostProfiles";
import {
  courtBookingMessage,
  gameDayMessage,
  paymentReminderMessage,
  voteReminderMessage,
} from "@/lib/messages";
import { formatVND, perPersonAmount } from "@/lib/money";
import { STATUS_BADGE, STATUS_LABEL, type EventStatus } from "@/lib/status";
import { AttendanceEditor } from "./AttendanceEditor";
import { UnmatchedTransactions } from "./UnmatchedTransactions";
import {
  setEventHostAction,
  setEventStatusAction,
  settleEventAction,
  togglePaidAction,
  unsettleEventAction,
  updateEventTimeAction,
  updateNoteAction,
} from "./actions";

function StatusForm({
  eventId,
  status,
  children,
}: {
  eventId: number;
  status: EventStatus;
  children: React.ReactNode;
}) {
  return (
    <form action={setEventStatusAction}>
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="status" value={status} />
      {children}
    </form>
  );
}

/** Một người trong danh sách thu tiền, kèm nút xác nhận hoặc bỏ xác nhận. */
function PayRow({
  eventId,
  person,
  amount,
  bankTx,
}: {
  eventId: number;
  person: VoteRow;
  amount: number;
  bankTx?: BankTransaction;
}) {
  const note = person.paid
    ? bankTx
      ? `Ngân hàng báo ${formatVND(bankTx.amount)}, ${bankTx.transactionDate}`
      : null
    : person.transferred
      ? "Đã báo chuyển"
      : "Chưa chuyển";
  return (
    <div className={row}>
      <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
        {person.member.name}
        {person.guests > 0 && (
          <span className="text-[13px] font-medium text-ink/65">
            {" "}
            {guestLabel(person)}, {formatVND(amount)}
          </span>
        )}
        {note && <span className="block text-[13px] font-medium text-ink/65">{note}</span>}
      </span>
      {/*
        Admin luôn tự xác nhận được "Đã nhận", kể cả khi thành viên chưa bấm
        "Đã chuyển".
      */}
      <form action={togglePaidAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="memberId" value={person.member.id} />
        <input type="hidden" name="paid" value={person.paid ? "false" : "true"} />
        <button
          aria-label={`${person.paid ? "Bỏ xác nhận" : "Đã nhận"}: ${person.member.name}`}
          className={btnSmall}
        >
          {person.paid ? "Bỏ xác nhận" : "Đã nhận"}
        </button>
      </form>
    </div>
  );
}

/**
 * Khối quản lý đầy đủ cho 1 buổi: chốt thu tiền, kết thúc, hủy/mở lại, ghi chú,
 * danh sách thanh toán. Dùng ở dashboard admin (buổi tuần này / buổi gần nhất)
 * và trang quản lý từng buổi trong lịch sử.
 */
export function EventAdminPanel({
  data,
  transactions,
  defaultHostId,
  hosts,
  showVoteReminders,
}: {
  data: EventWithVotes;
  transactions: BankTransaction[];
  defaultHostId: string;
  hosts: HostProfile[];
  showVoteReminders: boolean;
}) {
  const { event } = data;
  const per = event.totalCost
    ? perPersonAmount(event.totalCost, data.headCount)
    : 0;
  const going = data.rows.filter((r) => r.going === true);
  const viaBank = new Map(transactions.map((t) => [t.memberId, t]));
  const defaultHost =
    hosts.find((h) => h.id === Number(defaultHostId)) ?? null;
  const effectiveHostId = event.hostId ?? defaultHost?.id ?? null;
  const effectiveHost =
    hosts.find((h) => h.id === effectiveHostId) ?? null;
  // Người đã là mặc định thì bỏ khỏi danh sách chọn riêng — chọn "Mặc định" là đủ.
  const selectableHosts = hosts.filter((h) => h.id !== defaultHost?.id);

  const collecting =
    (event.status === "settled" || event.status === "completed") &&
    event.totalCost != null;
  const amountOf = (r: VoteRow) => per * (1 + r.guests);
  const paid = going.filter((r) => r.paid);
  // Người đã báo chuyển lên trước, vì chỉ còn chờ admin xem tài khoản.
  const unpaid = going
    .filter((r) => !r.paid)
    .sort((a, b) => Number(b.transferred) - Number(a.transferred));
  const sum = (rows: VoteRow[]) => rows.reduce((s, r) => s + amountOf(r), 0);
  const editId = `sua-${event.id}`;

  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[24px] leading-tight font-extrabold tracking-tight text-ink">
            {data.headCount} người đi
          </p>
          <p className="mt-0.5 text-[14px] font-medium text-ink/65">
            {event.startTime} – {event.endTime}
            {effectiveHost && `, ${effectiveHost.name} thu tiền`}
          </p>
          {event.note && (
            <p className="mt-0.5 text-[14px] font-medium text-ink/65">{event.note}</p>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold ${STATUS_BADGE[event.status]}`}
        >
          {STATUS_LABEL[event.status]}
        </span>
      </div>

      {event.status === "cancelled" && (
        <div className="mt-4">
          <StatusForm eventId={event.id} status="open">
            <button className={`w-full ${btnPlain}`}>Mở lại buổi</button>
          </StatusForm>
        </div>
      )}

      {event.status === "open" && data.goingCount > 0 && (
        <form action={settleEventAction} className={`mt-4 ${card}`}>
          <input type="hidden" name="eventId" value={event.id} />
          <label htmlFor={`cost-${event.id}`} className="block text-[15px] font-extrabold">
            Tổng chi phí
          </label>
          <p className={hint}>Tiền sân, nước, chia đều cho {data.headCount} người.</p>
          <div className="mt-2.5 flex gap-2">
            <input
              id={`cost-${event.id}`}
              type="text"
              name="totalCost"
              inputMode="numeric"
              placeholder="VD: 500000"
              className={field}
            />
            <button className={`shrink-0 ${btnPrimary}`}>Chốt chia tiền</button>
          </div>
        </form>
      )}

      {event.status === "open" && showVoteReminders && (
        <div className="mt-5">
          <h2 className="text-[16px] font-extrabold text-ink">Tin nhắn soạn sẵn</h2>
          {[
            { title: "Đặt sân", text: courtBookingMessage(event) },
            { title: "Nhắc vote", text: voteReminderMessage(data) },
            { title: "Nhắc giờ chơi", text: gameDayMessage(data) },
          ].map((m) => (
            <div key={m.title} className={row}>
              <span className="flex-1 text-[15px] font-semibold text-ink">{m.title}</span>
              <CopyButton label="Copy" text={m.text} />
            </div>
          ))}
        </div>
      )}

      {collecting && (
        <div className="mt-4">
          <div className="flex items-end justify-between gap-3">
            <p className="text-[13px] font-medium text-ink/65">
              Đã nhận
              <span className="block text-[28px] leading-tight font-extrabold tracking-tight text-ink tabular-nums">
                {formatVND(sum(paid))}
              </span>
            </p>
            <p className="pb-1 text-right text-[13px] font-medium text-ink/65 tabular-nums">
              {paid.length}/{going.length} người
              <span className="block">
                {formatVND(event.totalCost!)}, mỗi người {formatVND(per)}
              </span>
            </p>
          </div>
          <div aria-hidden="true" className="mt-2 mb-3 h-1.5 overflow-hidden rounded-full bg-ink/8">
            <div
              className="h-full rounded-full bg-success"
              style={{ width: `${going.length ? (paid.length / going.length) * 100 : 0}%` }}
            />
          </div>

          <UnmatchedTransactions
            data={data}
            transactions={transactions.filter((t) => t.memberId === null)}
          />

          {unpaid.map((r) => (
            <PayRow key={r.member.id} eventId={event.id} person={r} amount={amountOf(r)} />
          ))}
          {unpaid.length === 0 && (
            <p className="flex items-center gap-2 py-2 text-[15px] font-bold text-success">
              <Icon name="check" />
              Đã thu đủ
            </p>
          )}
          {paid.length > 0 && (
            <div className="border-t border-ink/10">
              <CollapsibleSection label={`${paid.length} người đã nhận tiền`}>
                {paid.map((r) => (
                  <PayRow
                    key={r.member.id}
                    eventId={event.id}
                    person={r}
                    amount={amountOf(r)}
                    bankTx={viaBank.get(r.member.id)}
                  />
                ))}
              </CollapsibleSection>
            </div>
          )}

          <div className="sticky bottom-[calc(var(--nav-space)+8px)] z-[5] -mx-2 flex gap-2 rounded-[20px] border border-ink/10 bg-white/95 p-2 shadow-float backdrop-blur-xl">
            <CopyButton
              primary
              className="flex-1"
              label="Copy tin nhắc tiền"
              text={paymentReminderMessage(data, effectiveHost)}
            />
            <a href={`#${editId}`} className={btnPlain}>
              <Icon name="sliders-horizontal" size={18} />
              Sửa
            </a>
          </div>
        </div>
      )}

      {event.status === "completed" && event.totalCost == null && (
        <p className="mt-4 flex items-center gap-2 text-[15px] font-bold text-success">
          <Icon name="check" />
          Đã kết thúc, không thu tiền
        </p>
      )}

      <div id={editId} className="mt-5 scroll-mt-16">
        <h2 className="text-[16px] font-extrabold text-ink">Chỉnh sửa buổi</h2>
        {(event.status === "open" || event.status === "settled") && (
          <CollapsibleSection label="Điểm danh, sửa vote">
            <AttendanceEditor eventId={event.id} rows={data.rows} />
          </CollapsibleSection>
        )}
        <CollapsibleSection label="Giờ chơi, người thu tiền, ghi chú">
          <div className="space-y-4">
            <form action={updateEventTimeAction}>
              <input type="hidden" name="eventId" value={event.id} />
              <span className={label}>Giờ chơi</span>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  name="startTime"
                  aria-label="Giờ bắt đầu"
                  defaultValue={event.startTime}
                  className={field}
                />
                <input
                  type="time"
                  name="endTime"
                  aria-label="Giờ kết thúc"
                  defaultValue={event.endTime}
                  className={field}
                />
                <button className={`shrink-0 ${btnPlain}`}>Lưu</button>
              </div>
            </form>
            {hosts.length > 0 && (
              <form action={setEventHostAction}>
                <input type="hidden" name="eventId" value={event.id} />
                <label htmlFor={`host-${event.id}`} className={label}>
                  Người thu tiền
                </label>
                <div className="flex gap-2">
                  <select
                    id={`host-${event.id}`}
                    name="hostId"
                    defaultValue={event.hostId ?? ""}
                    className={field}
                  >
                    <option value="">
                      Mặc định{defaultHost ? ` (${defaultHost.name})` : ""}
                    </option>
                    {selectableHosts.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                  <button className={`shrink-0 ${btnPlain}`}>Lưu</button>
                </div>
              </form>
            )}
            <form action={updateNoteAction}>
              <input type="hidden" name="eventId" value={event.id} />
              <label htmlFor={`note-${event.id}`} className={label}>
                Ghi chú
              </label>
              <div className="flex gap-2">
                <input
                  id={`note-${event.id}`}
                  type="text"
                  name="note"
                  defaultValue={event.note ?? ""}
                  placeholder="Sân, lưu ý..."
                  className={field}
                />
                <button className={`shrink-0 ${btnPlain}`}>Lưu</button>
              </div>
            </form>
          </div>
        </CollapsibleSection>
        {event.status !== "cancelled" && (
          <CollapsibleSection
            label={
              event.status === "open"
                ? "Kết thúc hoặc hủy buổi"
                : event.status === "settled"
                  ? "Sửa tổng chi phí, kết thúc buổi"
                  : "Mở lại buổi"
            }
          >
            <div className="flex flex-col gap-2.5">
              {event.status === "settled" && (
                <form action={unsettleEventAction}>
                  <input type="hidden" name="eventId" value={event.id} />
                  <button className={`w-full ${btnPlain}`}>Sửa lại tổng chi phí</button>
                </form>
              )}
              {event.status !== "completed" && (
                <StatusForm eventId={event.id} status="completed">
                  <button className={`w-full ${btnPlain}`}>
                    <Icon name="check" className="text-success" />
                    Kết thúc buổi
                  </button>
                </StatusForm>
              )}
              {event.status === "open" && (
                <StatusForm eventId={event.id} status="cancelled">
                  <ConfirmButton
                    label="Hủy buổi"
                    question={`Hủy buổi ${shortDate(event.eventDate)}?`}
                  />
                </StatusForm>
              )}
              {event.status === "completed" && (
                <StatusForm eventId={event.id} status="open">
                  <button className={`w-full ${btnPlain}`}>Mở lại buổi</button>
                </StatusForm>
              )}
            </div>
          </CollapsibleSection>
        )}
      </div>
    </section>
  );
}
