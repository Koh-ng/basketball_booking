import { Icon } from "@/components/Icon";

/** Hàng gập, bấm vào thì mở nội dung ngay tại chỗ. */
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
      className="group border-b border-ink/10"
    >
      <summary className="flex min-h-16 cursor-pointer items-center gap-3.5 py-3">
        {media}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold text-ink">{title}</span>
          <span className="mt-0.5 block text-[13px] font-medium text-ink/65">{text}</span>
        </span>
        <Icon
          name="chevron-down"
          className="text-ink/65 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="pt-1 pb-5 text-[14px] leading-relaxed font-medium text-ink/75">
        {children}
      </div>
    </details>
  );
}
