import type { Play, PlayerId } from "@/content/training/plays";
import { type Frame, movePath, passSegment, screenBar } from "@/lib/playDiagram";

/** Người có đường chạy được vẽ: đội công, và cả đội thủ ở tình huống phòng thủ. */
export function shownMovers(frame: Frame, kind: Play["kind"]): PlayerId[] {
  return (Object.keys(frame.moves) as PlayerId[]).filter(
    (id) => id[0] === "o" || kind === "defense",
  );
}

/** Đường chạy, dẫn bóng, chuyền và screen của một bước. */
export function PlayLines({
  frame,
  kind,
  uid,
  width = 0.8,
}: {
  frame: Frame;
  kind: Play["kind"];
  uid: string;
  width?: number;
}) {
  const pass = passSegment(frame);
  const arrow = `url(#${uid}-arrow)`;
  return (
    <>
      <defs>
        <marker
          id={`${uid}-arrow`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="4.5"
          markerHeight="4.5"
          orient="auto"
        >
          <path d="M0 0L10 5L0 10z" className="fill-ink" />
        </marker>
      </defs>
      <g fill="none" strokeWidth={width} className="stroke-ink" strokeLinejoin="round">
        {shownMovers(frame, kind).map((id) => {
          const move = frame.moves[id]!;
          const from = frame.from[id]!;
          const bar = move.screen ? screenBar(from, move) : null;
          return (
            <g key={id} opacity={id[0] === "x" ? 0.55 : 1}>
              <path
                d={movePath(from, move, frame.ballFrom === id)}
                markerEnd={bar ? undefined : arrow}
              />
              {bar && (
                <line
                  x1={bar[0][0]}
                  y1={bar[0][1]}
                  x2={bar[1][0]}
                  y2={bar[1][1]}
                  strokeWidth={width * 1.75}
                />
              )}
            </g>
          );
        })}
        {pass && (
          <line
            x1={pass[0][0]}
            y1={pass[0][1]}
            x2={pass[1][0]}
            y2={pass[1][1]}
            strokeDasharray="2 1.5"
            markerEnd={arrow}
          />
        )}
      </g>
    </>
  );
}
