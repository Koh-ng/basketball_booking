import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardLink } from "@/components/training/CardLink";
import { PositionCourt } from "@/components/training/Court";
import { DrillCard } from "@/components/training/DrillCard";
import { PageHeader } from "@/components/training/PageHeader";
import { DRILLS } from "@/content/training/drills";
import { getPlay } from "@/content/training/plays";
import { getPosition, POSITIONS } from "@/content/training/positions";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return POSITIONS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const position = getPosition((await params).id);
  if (!position) return {};
  return {
    title: `${position.short}: ${position.name} — Bóng Rổ Chủ Nhật`,
    description: position.summary,
  };
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-3 rounded-2xl border border-ink/8 bg-white p-4">
      <h2 className="text-[14.5px] font-extrabold text-ink">{title}</h2>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13.5px] leading-relaxed font-semibold text-ink/75 marker:text-brand-dark">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function PositionPage({ params }: Props) {
  const position = getPosition((await params).id);
  if (!position) notFound();
  // Bài riêng của vị trí lên trước, bài chung cho mọi người xếp sau.
  const drills = DRILLS.filter((d) => d.positions.includes(position.id)).sort(
    (a, b) => a.positions.length - b.positions.length,
  );

  return (
    <div>
      <PageHeader
        back={{ href: "/training/positions", label: "5 vị trí" }}
        title={`${position.short}: ${position.name}`}
        text={`${position.summary}.`}
      />

      <div className="rounded-2xl border border-ink/8 bg-white p-3">
        <PositionCourt
          spots={POSITIONS}
          active={position.short}
          label={`Chỗ đứng của ${position.short} trên nửa sân. ${position.spotText}`}
        />
        <p className="mt-2.5 text-[13.5px] font-semibold text-ink/75">
          <b className="font-extrabold text-ink">Chỗ đứng:</b> {position.spotText}
        </p>
      </div>

      <dl className="mt-3 rounded-2xl border border-ink/8 bg-white p-4 text-[13.5px] leading-relaxed">
        <dt className="font-extrabold text-ink">Khi công</dt>
        <dd className="mt-0.5 font-semibold text-ink/75">{position.offense}</dd>
        <dt className="mt-3 font-extrabold text-ink">Khi thủ</dt>
        <dd className="mt-0.5 font-semibold text-ink/75">{position.defense}</dd>
      </dl>

      <Points title="3 điều nên làm" items={position.dos} />
      <Points title="3 lỗi hay gặp" items={position.mistakes} />

      <h2 className="mt-6 mb-2 text-[16px] font-extrabold text-ink">Bài tập phù hợp</h2>
      <div className="flex flex-col gap-2.5">
        {drills.map((d) => (
          <DrillCard key={d.id} drill={d} />
        ))}
      </div>

      <h2 className="mt-6 mb-2 text-[16px] font-extrabold text-ink">Tình huống nên xem</h2>
      <div className="flex flex-col gap-2.5">
        {position.plays.map((slug) => {
          const play = getPlay(slug)!;
          return (
            <CardLink
              key={slug}
              href={`/training/plays/${slug}`}
              title={`${play.title} (${play.size}vs${play.size})`}
              text={play.lesson}
            />
          );
        })}
      </div>
    </div>
  );
}
