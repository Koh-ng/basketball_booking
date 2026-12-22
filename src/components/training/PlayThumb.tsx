import { useId } from "react";
import { CourtLines } from "@/components/training/Court";
import { PlayLines } from "@/components/training/PlayLines";
import type { Play, PlayerId } from "@/content/training/plays";
import { ballAt, buildFrames } from "@/lib/playDiagram";

/** Hình thu nhỏ của một bước, chỉ để nhận ra tình huống. */
export function PlayThumb({ play, step }: { play: Play; step: number }) {
  const uid = useId();
  const frame = buildFrames(play)[step];
  const ball = ballAt(frame, 1);
  return (
    <svg
      viewBox="0 0 100 74"
      aria-hidden="true"
      className="block w-full rounded-lg bg-brand-soft"
    >
      <CourtLines />
      <PlayLines frame={frame} kind={play.kind} uid={uid} width={1.6} />
      {(Object.keys(frame.to) as PlayerId[]).map((id) => {
        const [x, y] = frame.to[id]!;
        return id[0] === "o" ? (
          <circle
            key={id}
            cx={x}
            cy={y}
            r="4.4"
            strokeWidth="1.8"
            className="fill-white stroke-brand-dark"
          />
        ) : (
          <rect
            key={id}
            x={x - 3.8}
            y={y - 3.8}
            width="7.6"
            height="7.6"
            rx="1.6"
            className="fill-ink"
          />
        );
      })}
      <circle
        cx={ball[0]}
        cy={ball[1]}
        r="2.8"
        strokeWidth="0.7"
        className="fill-brand-light stroke-ink"
      />
    </svg>
  );
}
