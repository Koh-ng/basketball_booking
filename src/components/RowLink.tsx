import Link from "next/link";
import { Icon, type IconName } from "./Icon";

/** Một hàng trong danh sách mục, bấm cả hàng để mở. */
export function RowLink({
  href,
  icon,
  label,
  text,
  badge,
}: {
  href: string;
  icon: IconName;
  label: string;
  text?: string;
  badge?: string;
}) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className="flex min-h-14 items-center gap-3.5 border-b border-ink/10 py-2 transition last:border-b-0 active:opacity-60"
    >
      <Icon name={icon} />
      <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
        {label}
        {text && <span className="block text-[13px] font-medium text-ink/65">{text}</span>}
      </span>
      {badge && <span className="text-[13px] font-extrabold text-brand-dark">{badge}</span>}
      <Icon name="chevron-right" size={18} className="text-ink/65" />
    </Link>
  );
}
