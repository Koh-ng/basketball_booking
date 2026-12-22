import Link from "next/link";

/** Thẻ bấm được, có tiêu đề và một dòng mô tả. */
export function CardLink({
  href,
  title,
  text,
}: {
  href: string;
  title: string;
  text?: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white p-4 transition hover:border-brand/40 active:scale-[0.99]"
    >
      <span className="min-w-0">
        <span className="block text-[14.5px] font-extrabold text-ink">{title}</span>
        {text && (
          <span className="mt-0.5 block text-[13px] font-semibold text-ink/60">{text}</span>
        )}
      </span>
      <span aria-hidden="true" className="text-[18px] font-bold text-ink/35">
        ›
      </span>
    </Link>
  );
}
