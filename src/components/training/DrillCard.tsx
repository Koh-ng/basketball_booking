import type { Drill } from "@/content/training/drills";
import { POSITIONS } from "@/content/training/positions";

const PLACE = { home: "Ở nhà", hoop: "Cần rổ" } as const;

export function DrillCard({ drill }: { drill: Drill }) {
  const who =
    drill.positions.length === POSITIONS.length
      ? "Mọi vị trí"
      : POSITIONS.filter((p) => drill.positions.includes(p.id))
          .map((p) => p.short)
          .join(", ");
  return (
    <details className="group rounded-2xl border border-ink/8 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[14.5px] font-extrabold text-ink">{drill.title}</span>
          <span className="mt-0.5 block text-[13px] font-semibold text-ink/60">
            {PLACE[drill.place]}, {drill.minutes} phút. {who}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="text-[14px] text-ink/40 transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <div className="border-t border-ink/6 px-4 pt-3 pb-4 text-[13.5px] leading-relaxed font-semibold text-ink/75">
        <p>
          <b className="font-extrabold text-ink">Mục tiêu:</b> {drill.goal}.
        </p>
        <p className="mt-1.5">
          <b className="font-extrabold text-ink">Cần có:</b> {drill.gear}.
        </p>
        <ol className="mt-2.5 list-decimal space-y-1 pl-5 marker:font-extrabold marker:text-brand-dark">
          {drill.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="mt-2.5">
          <b className="font-extrabold text-ink">Số lần:</b> {drill.reps}
        </p>
        <p className="mt-1.5">
          <b className="font-extrabold text-ink">Làm đúng khi:</b> {drill.goodSign}
        </p>
        <a
          href={`https://www.youtube.com/watch?v=${drill.video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-ink/10 px-3 text-center text-[13px] font-extrabold text-brand-dark transition hover:bg-ink/4"
        >
          Xem video tiếng Anh ({drill.video.channel})
        </a>
      </div>
    </details>
  );
}
