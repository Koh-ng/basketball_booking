import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlayDiagram } from "@/components/training/PlayDiagram";
import { getPlay, KIND_LABEL, PLAYS } from "@/content/training/plays";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PLAYS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const play = getPlay((await params).slug);
  if (!play) return {};
  return {
    title: `${play.title} (${play.size}vs${play.size}) — Bóng Rổ Chủ Nhật`,
    description: play.lesson,
  };
}

export default async function PlayPage({ params }: Props) {
  const play = getPlay((await params).slug);
  if (!play) notFound();
  const next = PLAYS[PLAYS.indexOf(play) + 1];

  return (
    <div>
      <Link href="/training/plays" className="text-[13px] font-bold text-brand-dark">
        ‹ Tất cả tình huống
      </Link>
      <h1 className="mt-2 text-[20px] leading-tight font-extrabold text-ink">{play.title}</h1>
      <p className="mt-1 mb-4 text-[13.5px] font-semibold text-ink/60">
        {play.size}vs{play.size}, {KIND_LABEL[play.kind].toLowerCase()}. {play.lesson}.
      </p>

      <PlayDiagram play={play} />

      <dl className="mt-4 rounded-2xl border border-ink/8 bg-white p-4 text-[13.5px] leading-relaxed">
        <dt className="font-extrabold text-ink">Khi nào nên dùng</dt>
        <dd className="mt-0.5 font-semibold text-ink/70">{play.when}</dd>
        <dt className="mt-3.5 font-extrabold text-ink">Lỗi hay gặp</dt>
        <dd className="mt-0.5 font-semibold text-ink/70">{play.mistake}</dd>
      </dl>

      {next && (
        <Link
          href={`/training/plays/${next.slug}`}
          className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white p-4 text-[14px] font-extrabold text-ink transition hover:border-brand/40"
        >
          <span>
            Tiếp theo: {next.title} ({next.size}vs{next.size})
          </span>
          <span aria-hidden="true" className="text-[18px] font-bold text-ink/35">
            ›
          </span>
        </Link>
      )}
    </div>
  );
}
