import Link from "next/link";

export function PageHeader({
  back,
  title,
  text,
}: {
  back: { href: string; label: string };
  title: string;
  text: string;
}) {
  return (
    <>
      <Link href={back.href} className="text-[13px] font-bold text-brand-dark">
        ‹ {back.label}
      </Link>
      <h1 className="mt-2 mb-1 text-[20px] leading-tight font-extrabold text-ink">{title}</h1>
      <p className="mb-4 text-[13.5px] leading-relaxed font-semibold text-ink/60">{text}</p>
    </>
  );
}
