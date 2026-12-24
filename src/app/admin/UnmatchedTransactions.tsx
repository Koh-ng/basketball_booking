import { btnPrimary, field } from "@/components/ui";
import type { BankTransaction } from "@/db/schema";
import { amountDue, guessSender } from "@/lib/bankTransactions";
import type { EventWithVotes } from "@/lib/events";
import { formatVND } from "@/lib/money";
import { assignTransactionAction, dismissTransactionAction } from "./actions";

/** Tiền đã vào nhưng app không chắc của ai — admin gán hoặc bỏ qua. */
export function UnmatchedTransactions({
  data,
  transactions,
}: {
  data: EventWithVotes;
  transactions: BankTransaction[];
}) {
  const unpaid = data.rows.filter((r) => r.going && !r.paid);
  if (transactions.length === 0) return null;
  return (
    <div className="mb-2 rounded-2xl bg-amber-bg p-4">
      <h2 className="text-[15px] font-extrabold text-ink">
        {transactions.length} khoản đã vào, chưa rõ của ai
      </h2>
      {transactions.map((t) => (
        <div key={t.id} className="mt-3 border-t border-ink/10 pt-3">
          <p className="text-[15px] font-bold text-ink">
            {formatVND(t.amount)}{" "}
            <span className="text-[13px] font-medium text-ink/70">{t.transactionDate}</span>
          </p>
          <p className="mt-0.5 text-[13px] font-medium break-words text-ink/70">{t.content}</p>
          <form action={assignTransactionAction} className="mt-2.5 flex gap-2">
            <input type="hidden" name="eventId" value={data.event.id} />
            <input type="hidden" name="transactionId" value={t.id} />
            <select
              name="memberId"
              required
              defaultValue={guessSender(unpaid, t.content)?.member.id ?? ""}
              aria-label="Người chuyển"
              className={field}
            >
              <option value="">Của ai?</option>
              {unpaid.map((r) => (
                <option key={r.member.id} value={r.member.id}>
                  {r.member.name} ({formatVND(amountDue(data, r))})
                </option>
              ))}
            </select>
            <button className={`shrink-0 ${btnPrimary}`}>Đã nhận</button>
          </form>
          <form action={dismissTransactionAction}>
            <input type="hidden" name="eventId" value={data.event.id} />
            <input type="hidden" name="transactionId" value={t.id} />
            <button className="mt-1 min-h-11 cursor-pointer text-[14px] font-bold text-ink underline decoration-ink/30 underline-offset-2">
              Bỏ qua khoản này
            </button>
          </form>
        </div>
      ))}
    </div>
  );
}
