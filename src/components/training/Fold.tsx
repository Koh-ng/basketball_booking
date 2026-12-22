/** Thẻ gập, bấm vào thì mở nội dung ngay tại chỗ. */
export function Fold({
  title,
  text,
  media,
  onToggle,
  children,
}: {
  title: string;
  text: string;
  media?: React.ReactNode;
  onToggle?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <details
      onToggle={onToggle && ((e) => onToggle(e.currentTarget.open))}
      className="group rounded-2xl border border-ink/8 bg-white"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3.5 [&::-webkit-details-marker]:hidden">
        {media}
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] font-extrabold text-ink">{title}</span>
          <span className="mt-0.5 block text-[13px] font-semibold text-ink/60">{text}</span>
        </span>
        <span
          aria-hidden="true"
          className="text-[14px] text-ink/40 transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <div className="border-t border-ink/6 px-4 pt-3 pb-4 text-[13.5px] leading-relaxed font-semibold text-ink/75">
        {children}
      </div>
    </details>
  );
}
