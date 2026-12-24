import { Icon } from "./Icon";

/** Hàng đóng sẵn, bấm vào thì mở nội dung ngay bên dưới. */
export function CollapsibleSection({
  label,
  text,
  open,
  children,
}: {
  label: React.ReactNode;
  text?: React.ReactNode;
  /** Mở sẵn. */
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={open} className="group border-b border-ink/10 last:border-b-0">
      <summary className="flex min-h-[52px] cursor-pointer items-center gap-3 py-2">
        <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
          {label}
          {text && (
            <span className="block text-[13px] font-medium text-ink/65">{text}</span>
          )}
        </span>
        <Icon
          name="chevron-down"
          className="text-ink/65 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="pt-1 pb-4">{children}</div>
    </details>
  );
}
