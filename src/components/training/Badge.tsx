/** Ô vuông nhỏ chứa emoji hoặc con số, đặt trước tiêu đề. */
export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-[20px] leading-none font-extrabold text-brand-dark"
    >
      {children}
    </span>
  );
}
