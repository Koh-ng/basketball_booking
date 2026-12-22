import type { Point } from "@/content/training/plays";

/** Vạch nửa sân, dùng trong SVG có viewBox "0 0 100 74". */
export function CourtLines() {
  return (
    <>
      <g fill="none" strokeWidth="0.5" className="stroke-ink/25">
        <path d="M33.7 0V38.7H66.3V0" />
        <path d="M38 38.7a12 12 0 0 0 24 0" />
        <path d="M6 0V19.9A45 45 0 0 0 94 19.9V0" />
      </g>
      <g fill="none" strokeWidth="0.9" className="stroke-ink/60">
        <path d="M44 7.8H56" />
        <circle cx="50" cy="10.5" r="2.4" />
      </g>
    </>
  );
}

/** Sân với chỗ đứng của từng vị trí, tô đậm vị trí đang xem. */
export function PositionCourt({
  spots,
  active,
  label,
}: {
  spots: { short: string; spot: Point }[];
  active: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 100 74"
      role="img"
      aria-label={label}
      className="block w-full rounded-xl bg-brand-soft"
    >
      <CourtLines />
      {spots.map(({ short, spot: [x, y] }) => {
        const on = short === active;
        return (
          <g key={short} transform={`translate(${x} ${y})`}>
            <circle
              r={on ? 6 : 4.6}
              strokeWidth="0.8"
              className={on ? "fill-brand-dark stroke-brand-dark" : "fill-white stroke-ink/40"}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={on ? 5 : 4}
              fontWeight="800"
              className={on ? "fill-white" : "fill-ink/70"}
            >
              {short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
