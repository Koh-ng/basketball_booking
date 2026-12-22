import { Badge } from "@/components/training/Badge";
import { Fold } from "@/components/training/Fold";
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
            className="flex h-[68px] items-center justify-center rounded-lg bg-brand-soft text-[28px]"
          >
            {term.icon}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-[14.5px] font-extrabold text-ink">{term.name}</h3>
        <p className="mt-0.5">{term.text}</p>
      </div>
    </li>
  );
}

export function BasicsTab({ onOpenPlay }: { onOpenPlay: (slug: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      {RULE_GROUPS.map((g, i) => (
        <Fold
          key={g.title}
          title={g.title}
          text={g.note}
          media={<Badge>{g.icon}</Badge>}
          open={i === 0}
        >
          <ul>
            {g.rules.map((r) => (
              <li key={r.name} className={ROW}>
                <Badge>{r.icon}</Badge>
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-extrabold text-ink">{r.name}</h3>
                  <p className="mt-0.5">{r.text}</p>
                  <p className="mt-1 text-[13px] text-ink/60">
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
          media={<Badge>{g.icon}</Badge>}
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
