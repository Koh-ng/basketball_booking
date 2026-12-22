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
    <div className="rounded-xl border border-amber-border bg-amber-bg p-3">
      <p className="text-[12.5px] font-extrabold text-ink">
        🏦 Tiền đã vào, chưa rõ của ai ({transactions.length})
      </p>
      {transactions.map((t) => (
        <div key={t.id} className="mt-2.5 border-t border-ink/8 pt-2.5">
          <p className="text-[12.5px] font-bold text-ink">
            {formatVND(t.amount)}{" "}
            <span className="font-medium text-ink/50">
              · {t.transactionDate}
            </span>
          </p>
          <p className="mt-0.5 text-[11.5px] font-medium break-words text-ink/60">
            {t.content}
          </p>
          <div className="mt-1.5 flex gap-1.5">
            <form
              action={assignTransactionAction}
              className="flex min-w-0 flex-1 gap-1.5"
            >
              <input type="hidden" name="eventId" value={data.event.id} />
              <input type="hidden" name="transactionId" value={t.id} />
              <select
                name="memberId"
                required
                defaultValue={guessSender(unpaid, t.content)?.member.id ?? ""}
                aria-label="Người chuyển"
                className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-2 py-1.5 text-[12px]"
              >
                <option value="">— Của ai? —</option>
                {unpaid.map((r) => (
                  <option key={r.member.id} value={r.member.id}>
                    {r.member.name} ({formatVND(amountDue(data, r))})
                  </option>
                ))}
              </select>
              <button className="shrink-0 rounded-lg bg-brand px-3 text-[12px] font-bold text-white hover:brightness-95">
                Đã nhận
              </button>
            </form>
            <form action={dismissTransactionAction}>
              <input type="hidden" name="eventId" value={data.event.id} />
              <input type="hidden" name="transactionId" value={t.id} />
              <button className="h-full rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-[12px] font-bold text-ink/60 hover:bg-ink/3">
                Bỏ qua
              </button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
