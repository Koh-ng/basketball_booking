/** Class dùng chung cho nút và ô nhập, để mọi trang cùng một kiểu. */
const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl text-[15px] font-extrabold transition active:scale-[0.98] disabled:opacity-50 cursor-pointer";

/** Việc chính của màn hình. */
export const btnPrimary = `${btn} min-h-12 bg-brand px-4 text-white hover:brightness-95`;
export const btnPlain = `${btn} min-h-12 border border-ink/15 bg-white px-4 text-ink hover:bg-ink/4`;
/** Nút trong hàng danh sách, vẫn đủ 44px để bấm. */
export const btnSmall = `${btn} min-h-11 border border-ink/15 bg-white px-3.5 text-[14px] text-ink hover:bg-ink/4`;
export const btnDanger = `${btn} min-h-12 border border-danger-border bg-danger-bg px-4 text-danger hover:brightness-95`;

/** Chữ 16px: nhỏ hơn thì Safari trên iPhone tự phóng to trang khi bấm vào ô. */
export const field =
  "min-h-12 w-full min-w-0 rounded-xl border border-ink/20 bg-white px-3.5 text-[16px] font-semibold text-ink placeholder:font-medium placeholder:text-ink/60";
export const label = "mb-1.5 block text-[14px] font-bold text-ink";
export const hint = "text-[13px] leading-relaxed font-medium text-ink/65";
export const card = "rounded-2xl border border-ink/10 bg-white p-4";
export const row =
  "flex min-h-[52px] items-center gap-3 border-b border-ink/10 py-2 last:border-b-0";
