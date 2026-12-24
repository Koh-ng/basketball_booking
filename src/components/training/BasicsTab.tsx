import { Badge } from "@/components/training/Badge";
import { Fold } from "@/components/training/Fold";
import { Glyph } from "@/components/training/Glyph";
import { PlayThumb } from "@/components/training/PlayThumb";
import { RULE_GROUPS, TERM_GROUPS, type Term } from "@/content/training/basics";
import { getPlay } from "@/content/training/plays";

const ROW = "flex gap-3 border-b border-ink/6 py-3 first:pt-0 last:border-b-0 last:pb-0";

function TermRow({ term, onOpenPlay }: { term: Term; onOpenPlay: (slug: string) => void }) {
  const play = term.play && getPlay(term.play.slug);
  return (
    <li className={ROW}>
      <div className="w-[92px] shrink-0">
        {play ? (
          <button
            type="button"
            aria-label={`Xem sơ đồ ${term.name}`}
            onClick={() => onOpenPlay(play.slug)}
            className="block w-full transition active:scale-95"
          >
            <PlayThumb play={play} step={term.play!.step} />
            <span className="mt-1 block text-center text-[12px] font-extrabold text-brand-dark">
              Xem sơ đồ
            </span>
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="flex h-[68px] items-center justify-center rounded-lg bg-brand-soft text-brand-dark"
          >
            {term.icon && <Glyph icon={term.icon} size={28} />}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-[15px] font-extrabold text-ink">{term.name}</h3>
        <p className="mt-0.5">{term.text}</p>
      </div>
    </li>
  );
}

export function BasicsTab({ onOpenPlay }: { onOpenPlay: (slug: string) => void }) {
  return (
    <div className="flex flex-col">
      {RULE_GROUPS.map((g) => (
        <Fold
          key={g.title}
          title={g.title}
          text={g.note}
          media={<Badge icon={g.icon} />}
        >
          <ul>
            {g.rules.map((r) => (
              <li key={r.name} className={ROW}>
                <Badge icon={r.icon} />
                <div className="min-w-0">
                  <h3 className="text-[15px] font-extrabold text-ink">{r.name}</h3>
                  <p className="mt-0.5">{r.text}</p>
                  <p className="mt-1 text-[13px] text-ink/65">
                    <b className="font-extrabold">Ví dụ:</b> {r.example}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Fold>
      ))}
      {TERM_GROUPS.map((g) => (
        <Fold
          key={g.title}
          title={`Từ hay nghe ${g.title.toLowerCase()}`}
          text={g.terms.map((t) => t.name).join(", ")}
          media={<Badge icon={g.icon} />}
        >
          <ul>
            {g.terms.map((t) => (
              <TermRow key={t.name} term={t} onOpenPlay={onOpenPlay} />
            ))}
          </ul>
        </Fold>
      ))}
    </div>
  );
}
