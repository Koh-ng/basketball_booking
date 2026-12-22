import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isValidSepayAuth, processTransfer } from "@/lib/bankTransactions";
import { PUBLIC_DATA_TAG } from "@/lib/cached";

/**
 * Webhook SePay: gọi mỗi khi tài khoản ngân hàng có biến động. Lỗi server
 * (500) thì SePay tự gửi lại; các trường hợp bỏ qua vẫn trả success để SePay
 * không gửi lại vô ích.
 */
export async function POST(req: NextRequest) {
  if (!isValidSepayAuth(req.headers.get("authorization"))) {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const amount = Number(body?.transferAmount);
  if (body?.id == null || !Number.isInteger(amount) || amount <= 0) {
    return NextResponse.json({ success: false }, { status: 400 });
  }
  if (body.transferType !== "in") {
    return NextResponse.json({ success: true, result: "ignored" });
  }

  const result = await processTransfer({
    sepayId: String(body.id),
    accountNo: String(body.accountNumber ?? "").trim(),
    amount,
    content: String(body.content ?? "").slice(0, 500),
    transactionDate: String(body.transactionDate ?? "").slice(0, 30),
  });
  if (result === "paid") revalidateTag(PUBLIC_DATA_TAG, { expire: 0 });
  return NextResponse.json({ success: true, result });
}
