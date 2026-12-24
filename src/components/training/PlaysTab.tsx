import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Choice } from "@/components/training/Choice";
import { PlayDiagram, type Speed } from "@/components/training/PlayDiagram";
import { PlayThumb } from "@/components/training/PlayThumb";
import { KIND_LABEL, PLAYS, type Play } from "@/content/training/plays";

const SIZES = [2, 3, 4, 5] as const;

export function PlaysTab({
  play,
  onPick,
}: {
  play: Play;
  onPick: (slug: string) => void;
}) {
  // Giữ ở đây để đổi tình huống vẫn còn tốc độ đã chọn.
  const [speed, setSpeed] = useState<Speed>(1);
  const sameSize = PLAYS.filter((p) => p.size === play.size);
  return (
    <div>
      <div role="group" aria-label="Số người" className="flex gap-2">
        {SIZES.map((s) => (
          <Choice
            key={s}
            active={s === play.size}
            onClick={() => onPick(PLAYS.find((p) => p.size === s)!.slug)}
          >
            {s}vs{s}
          </Choice>
        ))}
      </div>
      <div
        role="group"
        aria-label="Tình huống"
        className={`mt-2 grid gap-1.5 ${sameSize.length > 4 ? "grid-cols-3" : "grid-cols-4"}`}
      >
        {sameSize.map((p) => {
          const active = p === play;
          return (
            <button
              key={p.slug}
              type="button"
              aria-label={`${p.title}, ${KIND_LABEL[p.kind].toLowerCase()}`}
              aria-pressed={active}
              onClick={() => onPick(p.slug)}
              className={`rounded-xl border p-1 transition active:scale-[0.98] ${
                active
                  ? "border-brand-dark bg-brand-soft"
                  : "border-ink/10 bg-white hover:bg-ink/4"
              }`}
            >
              <PlayThumb play={p} step={p.cover} />
              <span className="flex items-center justify-center gap-1 py-1 text-[12px] font-extrabold text-ink/70">
                <Icon name={p.kind === "attack" ? "swords" : "shield"} size={14} />
                {KIND_LABEL[p.kind]}
              </span>
            </button>
          );
        })}
      </div>

      <h2 className="mt-4 text-[17px] font-extrabold text-ink">{play.title}</h2>
      <p className="mb-2.5 text-[14px] font-semibold text-ink/65">{play.lesson}.</p>
      <PlayDiagram key={play.slug} play={play} speed={speed} onSpeed={setSpeed} />

      <dl className="mt-3 rounded-2xl border border-ink/8 bg-white p-4 text-[14px] leading-relaxed">
        <dt className="font-extrabold text-ink">Khi nào nên dùng</dt>
        <dd className="mt-0.5 font-semibold text-ink/75">{play.when}</dd>
        <dt className="mt-3 font-extrabold text-ink">Lỗi hay gặp</dt>
        <dd className="mt-0.5 font-semibold text-ink/75">{play.mistake}</dd>
      </dl>
    </div>
  );
}
