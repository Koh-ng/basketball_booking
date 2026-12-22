"use client";

import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import type { Play, PlayerId } from "@/content/training/plays";
import {
  ballAt,
  buildFrames,
  movePath,
  passSegment,
  playerAt,
  screenBar,
} from "@/lib/playDiagram";

const MOVE_MS = 1300;
const READ_MS = 2400;

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const btn =
  "flex h-11 items-center justify-center rounded-xl border text-[13px] font-extrabold transition active:scale-95 disabled:opacity-35 disabled:active:scale-100";
const btnPlain = `${btn} border-ink/10 bg-white text-ink hover:bg-ink/4`;
const btnMain = `${btn} border-brand-dark bg-brand-dark text-white hover:bg-brand`;

/** Sơ đồ nửa sân, chạy từng bước. Đội công là vòng tròn, đội thủ là ô vuông X. */
export function PlayDiagram({ play }: { play: Play }) {
  const frames = useMemo(() => buildFrames(play), [play]);
  const last = frames.length - 1;
  const uid = useId();
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);

  const t = reduced ? 1 : progress;
  const autoplay = playing && !reduced;

  // Chạy chuyển động của bước hiện tại.
  const moving = progress < 1;
  useEffect(() => {
    if (!moving) return;
    let raf = 0;
    let begin: number | null = null;
    const tick = (now: number) => {
      begin ??= now;
      const p = Math.min(1, (now - begin) / MOVE_MS);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [moving, step]);

  // Đang tự chạy thì nghỉ một nhịp cho kịp đọc rồi sang bước sau.
  useEffect(() => {
    if (!autoplay || moving) return;
    const timer = setTimeout(
      () => {
        if (step >= last) {
          setPlaying(false);
          return;
        }
        setStep(step + 1);
        setProgress(0);
      },
      step === 0 ? READ_MS / 2 : READ_MS,
    );
    return () => clearTimeout(timer);
  }, [autoplay, moving, step, last]);

  function go(next: number, animate: boolean) {
    setPlaying(false);
    setStep(next);
    setProgress(animate ? 0 : 1);
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= last) {
      setStep(0);
      setProgress(1);
    }
    setPlaying(true);
  }

  const frame = frames[step];
  const ids = Object.keys(frame.from) as PlayerId[];
  const eased = ease(t);
  const pass = passSegment(frame);
  const ball = ballAt(frame, eased);
  const showsLine = (id: PlayerId) => id[0] === "o" || play.kind === "defense";
  const movers = ids.filter((id) => frame.moves[id] && showsLine(id));

  return (
    <div className="rounded-2xl border border-ink/8 bg-white p-3">
      <svg
        viewBox="0 0 100 74"
        role="img"
        aria-label={`Sơ đồ ${play.title}, ${step === 0 ? "đội hình ban đầu" : `bước ${step} trên ${last}`}`}
        className="block w-full rounded-xl bg-brand-soft"
      >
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

        <g fill="none" strokeWidth="0.5" className="stroke-ink/25">
          <path d="M33.7 0V38.7H66.3V0" />
          <path d="M38 38.7a12 12 0 0 0 24 0" />
          <path d="M6 0V19.9A45 45 0 0 0 94 19.9V0" />
        </g>
        <g fill="none" strokeWidth="0.9" className="stroke-ink/60">
          <path d="M44 7.8H56" />
          <circle cx="50" cy="10.5" r="2.4" />
        </g>

        {movers.map((id) => {
          const from = frame.from[id]!;
          return (
            <circle
              key={id}
              cx={from[0]}
              cy={from[1]}
              r="4.2"
              fill="none"
              strokeWidth="0.5"
              strokeDasharray="1.4 1.2"
              className="stroke-ink/35"
            />
          );
        })}

        <g fill="none" strokeWidth="0.8" className="stroke-ink" strokeLinejoin="round">
          {movers.map((id) => {
            const move = frame.moves[id]!;
            const from = frame.from[id]!;
            const bar = move.screen ? screenBar(from, move) : null;
            return (
              <g key={id} opacity={id[0] === "x" ? 0.55 : 1}>
                <path
                  d={movePath(from, move, frame.ballFrom === id)}
                  markerEnd={bar ? undefined : `url(#${uid}-arrow)`}
                />
                {bar && (
                  <line
                    x1={bar[0][0]}
                    y1={bar[0][1]}
                    x2={bar[1][0]}
                    y2={bar[1][1]}
                    strokeWidth="1.4"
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
              markerEnd={`url(#${uid}-arrow)`}
            />
          )}
        </g>

        {ids.map((id) => {
          const [x, y] = playerAt(frame, id, eased);
          const attack = id[0] === "o";
          return (
            <g key={id} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
              {attack ? (
                <circle r="4.2" strokeWidth="0.9" className="fill-white stroke-brand-dark" />
              ) : (
                <rect x="-3.7" y="-3.7" width="7.4" height="7.4" rx="1.4" className="fill-ink" />
              )}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={attack ? 4.8 : 4}
                fontWeight="800"
                className={attack ? "fill-ink" : "fill-white"}
              >
                {attack ? id[1] : `X${id[1]}`}
              </text>
            </g>
          );
        })}

        <circle
          cx={ball[0].toFixed(2)}
          cy={ball[1].toFixed(2)}
          r="1.9"
          strokeWidth="0.5"
          className="fill-brand-light stroke-ink"
        />
      </svg>

      <div className="mt-3 min-h-[84px]" aria-live={autoplay ? "off" : "polite"}>
        <p className="text-[12px] font-extrabold text-brand-dark">
          {step === 0 ? "Đội hình ban đầu" : `Bước ${step}/${last}`}
        </p>
        <p className="mt-0.5 text-[14px] leading-relaxed font-semibold text-ink">
          {frame.text}
        </p>
      </div>

      <div className={`mt-2 grid gap-2 ${reduced ? "grid-cols-2" : "grid-cols-3"}`}>
        <button
          type="button"
          className={btnPlain}
          disabled={step === 0}
          onClick={() => go(step - 1, false)}
        >
          ‹ Trước
        </button>
        {!reduced && (
          <button
            type="button"
            className={btnMain}
            onClick={togglePlay}
          >
            {playing ? "Tạm dừng" : step >= last ? "Xem lại" : "Chạy"}
          </button>
        )}
        <button
          type="button"
          className={btnPlain}
          disabled={step === last}
          onClick={() => go(step + 1, true)}
        >
          Sau ›
        </button>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[11.5px] font-bold text-ink/60">
        <Legend label="Đội công">
          <circle cx="12" cy="6" r="4.6" strokeWidth="1.4" className="fill-white stroke-brand-dark" />
        </Legend>
        <Legend label="Đội thủ">
          <rect x="7.5" y="1.5" width="9" height="9" rx="2" className="fill-ink" />
        </Legend>
        <Legend label="Chạy">
          <path d="M1 6H23" />
        </Legend>
        <Legend label="Dẫn bóng">
          <path d="M1 6L4 2.5L8 9.5L12 2.5L16 9.5L20 2.5L23 6" />
        </Legend>
        <Legend label="Chuyền, ném">
          <path d="M1 6H23" strokeDasharray="4 3" />
        </Legend>
        <Legend label="Screen">
          <path d="M1 6H20M20 1.5V10.5" />
        </Legend>
      </ul>
    </div>
  );
}

function Legend({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <svg
        viewBox="0 0 24 12"
        width="24"
        height="12"
        fill="none"
        strokeWidth="1.6"
        className="stroke-ink"
        aria-hidden="true"
      >
        {children}
      </svg>
      {label}
    </li>
  );
}
