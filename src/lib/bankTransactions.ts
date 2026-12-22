import { createHmac, timingSafeEqual } from "crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { bankTransactions, events, votes, type Event } from "@/db/schema";
import { addDays, vnToday } from "./dates";
import { getEventVotes, type EventWithVotes, type VoteRow } from "./events";
import { getEffectiveHost } from "./hostProfiles";
import { perPersonAmount } from "./money";
import { getSettings } from "./settings";

/** Chỉ dò giao dịch không ghi rõ buổi trong khoảng này. */
const LOOKBACK_DAYS = 45;

export type IncomingTransfer = {
  /** Mã giao dịch bên SePay — SePay có thể gửi lại nhiều lần cùng 1 mã. */
  sepayId: string;
  accountNo: string;
  amount: number;
  content: string;
  transactionDate: string;
};

/** API key đặt trong webhook SePay, suy ra từ CRON_SECRET nên không cần thêm env. */
export function sepayWebhookKey(): string | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update("sepay-webhook").digest("hex");
}

export function isValidSepayAuth(header: string | null): boolean {
  const key = sepayWebhookKey();
  const sent = header?.match(/^apikey\s+(\S+)$/i)?.[1];
  if (!key || !sent) return false;
  const a = Buffer.from(sent);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Bỏ dấu, viết thường, ký tự lạ thành khoảng trắng — như ngân hàng vẫn làm. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Đọc nội dung QR của app: "BongRo 2026-12-20 Thiên Sơn" + phần ngân hàng chèn thêm. */
export function parseMemo(content: string) {
  const m = normalize(content).match(
    /bongro ?(\d{4}) ?(\d{2}) ?(\d{2}) ?(.*)$/,
  );
  return m ? { eventDate: `${m[1]}-${m[2]}-${m[3]}`, rest: m[4] } : null;
}

/** Tên dài nhất thoả điều kiện; trùng tên thì trả null để admin tự chọn. */
function longestName(
  rows: VoteRow[],
  matches: (name: string) => boolean,
): VoteRow | null {
  const found = rows
    .map((row) => ({ row, name: normalize(row.member.name) }))
    .filter(({ name }) => name && matches(name))
    .sort((a, b) => b.name.length - a.name.length);
  if (found[1]?.name.length === found[0]?.name.length) return null;
  return found[0]?.row ?? null;
}

export function matchMemoName(rows: VoteRow[], rest: string) {
  return longestName(rows, (name) => `${rest} `.startsWith(`${name} `));
}

/** Đoán người chuyển từ tên chủ tài khoản — chỉ để gợi ý cho admin. */
export function guessSender(rows: VoteRow[], content: string) {
  const sender = ` ${normalize(content).split(" toi ")[0]} `;
  return longestName(rows, (name) => sender.includes(` ${name} `));
}

export function amountDue(data: EventWithVotes, row: VoteRow): number {
  const per = perPersonAmount(data.event.totalCost ?? 0, data.headCount);
  return per * (1 + row.guests);
}

/** Các buổi đang thu tiền vào tài khoản này, mới nhất trước. */
async function collectingEvents(accountNo: string): Promise<Event[]> {
  const [{ defaultHostId }, settled] = await Promise.all([
    getSettings(),
    db
      .select()
      .from(events)
      .where(inArray(events.status, ["settled", "completed"]))
      .orderBy(desc(events.eventDate)),
  ]);
  const hosts = await Promise.all(
    settled.map((e) => getEffectiveHost(e.hostId, defaultHostId)),
  );
  return settled.filter(
    (e, i) => e.totalCost && hosts[i]?.bankAccountNo.trim() === accountNo,
  );
}

export type TransferResult = "paid" | "needs-review" | "ignored" | "duplicate";

/**
 * Xử lý 1 khoản tiền vào. Chỉ tự xác nhận khi nội dung ghi đúng buổi + đúng
 * tên và đủ tiền; gần đúng thì lưu lại cho admin gán; không liên quan tới
 * bóng rổ thì bỏ qua, không lưu.
 */
export async function processTransfer(
  tx: IncomingTransfer,
): Promise<TransferResult> {
  const candidates = await collectingEvents(tx.accountNo);
  if (candidates.length === 0) return "ignored";

  const memo = parseMemo(tx.content);
  let event = memo
    ? candidates.find((e) => e.eventDate === memo.eventDate)
    : undefined;
  let row: VoteRow | null = null;

  if (memo && event) {
    const data = await getEventVotes(event);
    const named = matchMemoName(data.rows, memo.rest);
    if (named?.going && tx.amount >= amountDue(data, named)) row = named;
  } else {
    const since = addDays(vnToday(), -LOOKBACK_DAYS);
    for (const e of candidates.filter((c) => c.eventDate >= since)) {
      const data = await getEventVotes(e);
      const owes = data.rows.some(
        (r) => r.going && !r.paid && amountDue(data, r) === tx.amount,
      );
      if (owes) {
        event = e;
        break;
      }
    }
    if (!event && memo) event = candidates[0];
  }
  if (!event) return "ignored";

  const eventId = event.id;
  const memberId = row?.member.id ?? null;
  return db.transaction(async (t) => {
    const inserted = await t
      .insert(bankTransactions)
      .values({
        sepayId: tx.sepayId,
        amount: tx.amount,
        content: tx.content,
        transactionDate: tx.transactionDate,
        eventId,
        memberId,
      })
      .onConflictDoNothing({ target: bankTransactions.sepayId })
      .returning({ id: bankTransactions.id });
    if (inserted.length === 0) return "duplicate";
    if (memberId === null) return "needs-review";
    await t
      .update(votes)
      .set({ paid: true, paidAt: new Date() })
      .where(and(eq(votes.eventId, eventId), eq(votes.memberId, memberId)));
    return "paid";
  });
}

export async function listEventTransactions(eventId: number) {
  return db
    .select()
    .from(bankTransactions)
    .where(
      and(
        eq(bankTransactions.eventId, eventId),
        eq(bankTransactions.dismissed, false),
      ),
    )
    .orderBy(bankTransactions.id);
}

/** Admin gán 1 giao dịch chưa khớp cho thành viên -> tính là đã nhận tiền. */
export async function assignTransaction(id: number, memberId: number) {
  await db.transaction(async (t) => {
    const [tx] = await t
      .update(bankTransactions)
      .set({ memberId })
      .where(eq(bankTransactions.id, id))
      .returning({ eventId: bankTransactions.eventId });
    if (!tx) return;
    await t
      .update(votes)
      .set({ paid: true, paidAt: new Date() })
      .where(and(eq(votes.eventId, tx.eventId), eq(votes.memberId, memberId)));
  });
}

export async function dismissTransaction(id: number) {
  await db
    .update(bankTransactions)
    .set({ dismissed: true })
    .where(eq(bankTransactions.id, id));
}
