import { Fold } from "@/components/training/Fold";
import type { Drill } from "@/content/training/drills";
import { POSITIONS } from "@/content/training/positions";

const PLACE = { home: "🏠 Ở nhà", hoop: "🏀 Cần rổ" } as const;

/** Ảnh xem trước của video, lấy thẳng từ YouTube. */
function VideoImage({ id, className }: { id: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
      alt=""
      width={320}
      height={180}
      loading="lazy"
      className={`bg-ink/8 object-cover ${className}`}
    />
  );
}

export function DrillCard({ drill }: { drill: Drill }) {
  const who =
    drill.positions.length === POSITIONS.length
      ? "Mọi vị trí"
      : POSITIONS.filter((p) => drill.positions.includes(p.id))
          .map((p) => p.short)
          .join(", ");
  return (
    <Fold
      title={drill.title}
      text={`${PLACE[drill.place]}, ${drill.minutes} phút. ${who}`}
      media={
        <VideoImage id={drill.video.id} className="h-[54px] w-[76px] shrink-0 rounded-lg" />
      }
    >
      <a
        href={`https://www.youtube.com/watch?v=${drill.video.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mb-3 block overflow-hidden rounded-xl"
      >
        <VideoImage id={drill.video.id} className="aspect-video h-auto w-full" />
        <span className="absolute inset-x-0 bottom-0 bg-ink/80 px-3 py-2 text-[13px] font-extrabold text-white">
          ▶ Xem video tiếng Anh ({drill.video.channel})
        </span>
      </a>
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
    </Fold>
  );
}
