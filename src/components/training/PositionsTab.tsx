import { useRef } from "react";
import { Choice } from "@/components/training/Choice";
import { PositionCourt } from "@/components/training/Court";
import { DrillCard } from "@/components/training/DrillCard";
import { Glyph } from "@/components/training/Glyph";
import { PlayThumb } from "@/components/training/PlayThumb";
import { PositionQuiz } from "@/components/training/PositionQuiz";
import { Stars } from "@/components/training/Stars";
import { DRILLS } from "@/content/training/drills";
import { getPlay } from "@/content/training/plays";
import { POSITIONS, type Position, type PositionId } from "@/content/training/positions";

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      <h3 className="mt-3.5 font-extrabold text-ink">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-brand-dark">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </>
  );
}

export function PositionsTab({
  position,
  onPick,
  onOpenPlay,
}: {
  position: Position;
  onPick: (id: PositionId) => void;
  onOpenPlay: (slug: string) => void;
}) {
  const detail = useRef<HTMLDivElement>(null);
  // Bài chung cho mọi vị trí đã có ở tab Bài tập, ở đây chỉ hiện bài riêng.
  const drills = DRILLS.filter(
    (d) => d.positions.length < POSITIONS.length && d.positions.includes(position.id),
  );

  return (
    <div>
      <PositionQuiz
        onPick={(id) => {
          onPick(id);
          detail.current?.scrollIntoView();
        }}
      />

      <div ref={detail} className="scroll-mt-[128px] pt-4">
        <div role="group" aria-label="Chọn vị trí" className="flex gap-1.5">
          {POSITIONS.map((p) => (
            <Choice key={p.id} tall active={p === position} onClick={() => onPick(p.id)}>
              <span className="mb-0.5 flex h-6 items-center justify-center">
                <Glyph icon={p.icon} />
              </span>
              {p.short}
            </Choice>
          ))}
        </div>

        <h2 className="mt-4 text-[17px] font-extrabold text-ink">
          {position.short}: {position.name}
        </h2>
        <p className="mb-2.5 text-[14px] font-semibold text-ink/65">{position.summary}.</p>

        <div className="rounded-2xl border border-ink/8 bg-white p-3">
          <PositionCourt
            spots={POSITIONS}
            active={position.short}
            label={`Chỗ đứng của ${position.short} trên nửa sân. ${position.spotText}`}
          />
          <div className="px-1 pt-3 pb-1 text-[14px] leading-relaxed font-semibold text-ink/75">
            <p>
              <b className="font-extrabold text-ink">Chỗ đứng:</b> {position.spotText}
            </p>
            <p className="mt-1.5">
              <b className="font-extrabold text-ink">Khi công:</b> {position.offense}
            </p>
            <p className="mt-1.5">
              <b className="font-extrabold text-ink">Khi thủ:</b> {position.defense}
            </p>
            <Points title="3 điều nên làm" items={position.dos} />
            <Points title="3 lỗi hay gặp" items={position.mistakes} />
          </div>
        </div>

        <h2 className="mt-5 mb-2 text-[15px] font-extrabold text-ink">
          Cầu thủ NBA chơi {position.short}
        </h2>
        <Stars stars={position.stars} />

        <h2 className="mt-5 mb-2 text-[15px] font-extrabold text-ink">
          Bài tập riêng cho {position.short}
        </h2>
        <div className="flex flex-col">
          {drills.map((d) => (
            <DrillCard key={d.id} drill={d} />
          ))}
        </div>

        <h2 className="mt-5 mb-2 text-[15px] font-extrabold text-ink">Tình huống nên xem</h2>
        <div className="grid grid-cols-3 gap-2">
          {position.plays.map((slug) => {
            const play = getPlay(slug)!;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => onOpenPlay(slug)}
                className="rounded-xl border border-ink/10 bg-white p-1.5 text-left transition hover:bg-ink/4 active:scale-[0.98]"
              >
                <PlayThumb play={play} step={play.cover} />
                <span className="mt-1.5 block px-0.5 text-[12px] leading-snug font-extrabold text-ink">
                  {play.title}
                </span>
                <span className="block px-0.5 text-[12px] font-bold text-ink/65">
                  {play.size}vs{play.size}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
