import { CollapsibleSection } from "./CollapsibleSection";
import { Icon } from "./Icon";
import { LoginPrompt } from "./LoginPrompt";
import { PayActions, type BankLink } from "./PayActions";
import { guestLabel, PaidStatus } from "./StatusText";
import { hint, row } from "./ui";

export type PaymentRowClient = {
  memberId: number;
  name: string;
  guests: number;
  guestNames: string | null;
  amountLabel: string;
  transferred: boolean;
  paid: boolean;
  qrUrl: string | null;
  bankDeepLinks: BankLink[];
};

/** Phần của riêng người đang xem: số tiền, mã QR, hoặc trạng thái đã chuyển. */
function MyPayment({
  me,
  bankLine,
  splitLabel,
  eventId,
}: {
  me: PaymentRowClient;
  bankLine: string | null;
  splitLabel: string;
  eventId: number;
}) {
  const done = me.paid || me.transferred;
  return (
    <div className="text-center">
      <p className="text-[14px] font-semibold text-ink/65">
        {me.paid ? "Bạn đã trả" : me.transferred ? "Bạn đã báo chuyển" : "Bạn cần chuyển"}
      </p>
      <p className="text-[38px] leading-tight font-extrabold tracking-tight tabular-nums">
        {me.amountLabel}
      </p>
      <p className={hint}>
        {splitLabel}
        {me.guests > 0 && `, gồm bạn và ${me.guests} khách`}
      </p>

      {done ? (
        <p
          className={`mt-3 flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-[14px] font-bold ${
            me.paid ? "bg-success-bg text-success" : "bg-ink/5 text-ink/75"
          }`}
        >
          <Icon name={me.paid ? "check" : "clock"} size={18} />
          {me.paid ? "Admin đã nhận được tiền" : "Đang chờ admin xác nhận"}
        </p>
      ) : (
        <>
          {me.qrUrl && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={me.qrUrl}
                alt={`Mã QR chuyển ${me.amountLabel}`}
                width={200}
                height={200}
                className="mx-auto mt-3 mb-2 block size-[200px] rounded-2xl border border-ink/10 bg-white object-contain p-1.5"
              />
              {bankLine && <p className={hint}>{bankLine}</p>}
              <p className={hint}>Giữ nguyên nội dung chuyển khoản để app tự nhận ra bạn.</p>
            </>
          )}
          <div className="mt-3.5">
            <PayActions eventId={eventId} banks={me.bankDeepLinks} />
          </div>
        </>
      )}
    </div>
  );
}

export function PaymentSection({
  rows,
  me,
  loggedIn,
  perPersonLabel,
  totalLabel,
  headCount,
  bankLine,
  eventId,
}: {
  rows: PaymentRowClient[];
  me: PaymentRowClient | null;
  loggedIn: boolean;
  perPersonLabel: string;
  totalLabel: string;
  headCount: number;
  bankLine: string | null;
  eventId: number;
}) {
  const split = `${totalLabel} chia ${headCount} người`;
  return (
    <div>
      {me ? (
        <MyPayment me={me} bankLine={bankLine} splitLabel={split} eventId={eventId} />
      ) : (
        <>
          <p className="text-[24px] leading-tight font-extrabold tabular-nums">
            {perPersonLabel}/người
          </p>
          <p className={`mt-0.5 mb-3.5 ${hint}`}>
            {split}
            {bankLine && <span className="block">{bankLine}</span>}
          </p>
          {!loggedIn && <LoginPrompt next={`/events/${eventId}`} goal="xem mã QR của bạn" />}
        </>
      )}

      <div className="mt-5 border-t border-ink/10">
        <CollapsibleSection
          open
          label={`Đã thu ${rows.filter((r) => r.paid).length}/${rows.length}`}
        >
          {rows.map((r) => (
            <div key={r.memberId} className={`${row} min-h-11`}>
              <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                {r.name}
                {r.guests > 0 && (
                  <span className="block text-[13px] font-medium text-ink/65">
                    {guestLabel(r)}, {r.amountLabel}
                  </span>
                )}
              </span>
              <PaidStatus paid={r.paid} transferred={r.transferred} />
            </div>
          ))}
        </CollapsibleSection>
      </div>
    </div>
  );
}
