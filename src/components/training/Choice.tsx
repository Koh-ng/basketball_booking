/** Nút chọn trong một nhóm lọc. */
export function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-11 flex-1 rounded-xl border text-[13.5px] font-extrabold transition active:scale-95 ${
        active
          ? "border-brand-dark bg-brand-dark text-white"
          : "border-ink/10 bg-white text-ink/65 hover:bg-ink/4"
      }`}
    >
      {children}
    </button>
  );
}
