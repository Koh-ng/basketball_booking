import Link from "next/link";
import { Icon } from "./Icon";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="-ml-1.5 inline-flex min-h-11 items-center gap-0.5 pr-3 text-[14px] font-bold text-brand-dark"
    >
      <Icon name="chevron-left" />
      {label}
    </Link>
  );
}

/** Tiêu đề trang, có nút quay lại khi là trang con. */
export function PageHeader({
  title,
  text,
  back,
  children,
}: {
  title: string;
  text?: React.ReactNode;
  back?: { href: string; label: string };
  /** Phần nằm bên phải tiêu đề, VD nhãn trạng thái. */
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      {back && <BackLink {...back} />}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-balance text-ink">
          {title}
        </h1>
        {children}
      </div>
      {text && (
        <p className="mt-1.5 text-[14px] leading-relaxed font-medium text-ink/65">{text}</p>
      )}
    </div>
  );
}
