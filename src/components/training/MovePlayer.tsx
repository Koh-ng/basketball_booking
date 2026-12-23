"use client";

import { useEffect, useRef, useState } from "react";
import { Choice } from "@/components/training/Choice";
import { MOVES, type MoveId } from "@/content/training/moves";
import { placeCamera } from "@/lib/moves3d/camera";
import type { Camera, Move } from "@/lib/moves3d/move";
import { createViewer, type Viewer } from "@/lib/moves3d/viewer";

let athlete: Promise<ArrayBuffer> | null = null;

/** Người mẫu dùng chung cho mọi bài, chỉ tải một lần. */
function loadAthlete() {
  athlete ??= (async () => {
    const res = await fetch("/training/3d/athlete.bin.gz");
    if (!res.ok) throw new Error(`athlete ${res.status}`);
    const data = await res.arrayBuffer();
    const head = new Uint8Array(data, 0, 2);
    // Có máy chủ khai báo sẵn gzip nên trình duyệt đã tự giải nén.
    if (head[0] !== 0x1f || head[1] !== 0x8b) return data;
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  })();
  athlete.catch(() => {
    athlete = null;
  });
  return athlete;
}

const VIEWS: { label: string; az: number | null }[] = [
  { label: "gợi ý", az: null },
  { label: "trước", az: 18 },
  { label: "bên", az: -90 },
  { label: "sau", az: -162 },
];

// Cùng các mức với sơ đồ tình huống.
const SPEEDS = [0.5, 1, 2] as const;
type Speed = (typeof SPEEDS)[number];

/** Ở mức 1x, động tác chạy nhanh hơn ngoài đời từng này lần. */
const PACE = 1.5;

/** Mức vừa chọn, mở bài khác thì giữ nguyên. */
let lastSpeed: Speed = 1;

/** Những gì vòng lặp vẽ cần, để ngoài state cho khỏi render lại mỗi khung hình. */
type Playback = {
  t: number;
  playing: boolean;
  speed: Speed;
  view: number;
  /** Bấm vào một bước thì chạy tới đây rồi dừng. */
  stopAt: number | null;
  /** Người xem kéo để xoay. */
  turn: [number, number];
  dirty: boolean;
};

const stepAt = (move: Move, t: number) => {
  const i = move.steps.findIndex((s) => t < s.end);
  return i < 0 ? move.steps.length - 1 : i;
};

const BUTTON =
  "h-11 rounded-xl border text-[13.5px] font-extrabold transition active:scale-95";
const PLAIN = "border-ink/10 bg-white text-ink/75 hover:bg-ink/4";

/**
 * Người mẫu 3D làm từng bước của bài tập. Chỉ nên hiện khi bài đang mở,
 * vì mỗi khung 3D chiếm bộ nhớ đồ hoạ của điện thoại.
 */
export default function MovePlayer({ id, steps }: { id: MoveId; steps: string[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const drag = useRef<[number, number] | null>(null);
  const play = useRef<Playback>({
    t: 0,
    playing: true,
    speed: lastSpeed,
    view: 0,
    stopAt: null,
    turn: [0, 0],
    dirty: true,
  });
  const [move, setMove] = useState<Move | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<Speed>(lastSpeed);
  const [view, setView] = useState(0);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    const box = stage.current!;
    const p = play.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let closed = false;
    let frame = 0;
    let stop = () => {};

    const run = (m: Move, data: ArrayBuffer) => {
      let canvas: HTMLCanvasElement | null = null;
      let viewer: Viewer | null = null;
      let cam: Camera | null = null;
      let last = 0;
      let shown = -1;

      const resize = () => {
        if (!canvas) return;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(box.clientWidth * dpr);
        const h = Math.round(box.clientHeight * dpr);
        if (!w || !h || (canvas.width === w && canvas.height === h)) return;
        canvas.width = w;
        canvas.height = h;
        p.dirty = true;
      };
      const fail = () => {
        cancelAnimationFrame(frame);
        setStatus("failed");
      };

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
        last = now;
        if (!viewer || !canvas?.width) return;
        if (p.playing) {
          // Đoạn khó vẫn chậm lại một chút, lấy căn để không chậm quá.
          const auto = m.slow?.find(([a, b]) => p.t > a && p.t < b)?.[2] ?? 1;
          const before = p.t;
          p.t += dt * Math.sqrt(auto) * PACE * p.speed;
          if (p.stopAt !== null && p.t >= p.stopAt) {
            p.t = p.stopAt;
            p.stopAt = null;
            p.playing = false;
            setPlaying(false);
          } else if (p.t >= m.duration) {
            p.t = 0;
            cam = null;
          } else if (m.cuts?.some((c) => before < c && p.t >= c)) {
            cam = null;
          }
          p.dirty = true;
        }
        const i = stepAt(m, p.t);
        const s = m.steps[i];
        if (i !== shown) {
          shown = i;
          setStep(i);
        }
        const fills = bars.current?.querySelectorAll<HTMLElement>("[data-fill]");
        m.steps.forEach((x, k) => {
          const u = Math.min(1, Math.max(0, (p.t - x.t) / (x.end - x.t)));
          if (fills?.[k]) fills[k].style.transform = `scaleX(${u})`;
        });

        const goal: Camera = [
          (VIEWS[p.view].az ?? s.cam[0]) + p.turn[0],
          s.cam[1] + p.turn[1],
          s.cam[2],
          s.cam[3],
          s.cam[4],
        ];
        const k = cam ? 1 - Math.exp(-dt * 5 * Math.max(1, p.speed)) : 1;
        const from: Camera = cam ?? goal;
        const next = goal.map((g, j) => from[j] + (g - from[j]) * k) as Camera;
        const moving = !cam || next.some((v, j) => Math.abs(v - from[j]) > 0.002);
        cam = next;
        if (!p.dirty && !moving) return;
        p.dirty = false;
        const f = m.frame(p.t);
        const fade = Math.min(1, (p.t - s.t) / 0.5) * (0.75 + 0.25 * Math.sin(p.t * 5));
        viewer.draw(m, f, {
          ...placeCamera(m, f, cam),
          focus: s.focus,
          focusAlpha: p.t > s.hold + 0.4 ? 0 : fade,
        });
      };

      const close = () => {
        cancelAnimationFrame(frame);
        canvas?.removeEventListener("webglcontextlost", fail);
        viewer?.dispose();
        canvas?.remove();
        canvas = null;
        viewer = null;
      };
      const open = () => {
        if (viewer) return;
        canvas = document.createElement("canvas");
        canvas.className = "absolute inset-0 size-full";
        canvas.addEventListener("webglcontextlost", fail);
        box.prepend(canvas);
        resize();
        try {
          viewer = createViewer(canvas, data);
        } catch (e) {
          console.error(e);
        }
        if (!viewer) return fail();
        cam = null;
        last = performance.now();
        frame = requestAnimationFrame(tick);
        setStatus("ready");
      };
      // Trượt khỏi màn hình thì ngừng vẽ và trả bộ nhớ, trượt lại thì chạy tiếp.
      const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? open() : close()));
      const sized = new ResizeObserver(resize);
      seen.observe(box);
      sized.observe(box);
      stop = () => {
        seen.disconnect();
        sized.disconnect();
        close();
      };
    };

    Promise.all([MOVES[id](), loadAthlete()]).then(
      ([m, data]) => {
        if (closed) return;
        if (reduced) {
          p.playing = false;
          p.t = m.steps[0].hold;
          setPlaying(false);
        }
        setMove(m);
        run(m, data);
      },
      (e) => {
        console.error(e);
        if (!closed) setStatus("failed");
      },
    );
    return () => {
      closed = true;
      stop();
    };
  }, [id]);

  const set = (change: Partial<Playback>) => {
    Object.assign(play.current, change, { dirty: true });
    if (change.playing !== undefined) setPlaying(change.playing);
  };
  const goTo = (i: number) => {
    const s = move?.steps[i];
    if (!s) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    set({ t: reduced ? s.hold : s.t, stopAt: s.hold, playing: !reduced });
  };

  if (status === "failed") {
    return (
      <div>
        <p className="mb-2 rounded-xl bg-ink/5 px-3 py-2">
          Máy này chưa mở được hình 3D. Bạn đọc các bước dưới đây nhé.
        </p>
        <ol className="list-decimal space-y-1 pl-5 marker:font-extrabold marker:text-brand-dark">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div>
      <div
        ref={stage}
        role="img"
        aria-label="Người mẫu 3D làm động tác"
        className="relative -mx-4 -mt-3 h-[clamp(280px,54svh,420px)] cursor-grab touch-pan-y overflow-hidden bg-page select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX, e.clientY];
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current[0];
          const dy = e.pointerType === "mouse" ? e.clientY - drag.current[1] : 0;
          drag.current = [e.clientX, e.clientY];
          const [az, el] = play.current.turn;
          set({ turn: [az - dx * 0.55, Math.min(50, Math.max(-6, el + dy * 0.3))] });
          if (dx) setTurned(true);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {status === "loading" && (
          <span className="absolute inset-0 grid place-content-center">Đang tải hình 3D…</span>
        )}
        {status === "ready" && !turned && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-white/80 px-2.5 py-0.5 text-[12.5px] text-ink/70"
          >
            Kéo ngang để xoay
          </span>
        )}
      </div>

      <div ref={bars} className="mt-1 grid grid-cols-4 gap-1.5">
        {steps.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-label={`Bước ${i + 1}: ${s}`}
            aria-current={i === step ? "step" : undefined}
            onClick={() => goTo(i)}
            className={`flex h-11 flex-col justify-center gap-1.5 text-[12.5px] font-extrabold ${
              i === step ? "text-ink" : "text-ink/55"
            }`}
          >
            <span className="block h-1.5 w-full overflow-hidden rounded-full bg-ink/12">
              <span
                data-fill
                className="block h-full origin-left bg-brand-dark"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
            Bước {i + 1}
          </button>
        ))}
      </div>

      <div className="min-h-[92px] pt-1">
        <p className="text-[15.5px] leading-snug font-extrabold text-ink">{steps[step]}</p>
        <p className="mt-1 text-[13.5px]">{move?.steps[step].tip}</p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => set({ playing: !playing, stopAt: null })}
          className={`${BUTTON} border-ink bg-ink text-white`}
        >
          {playing ? "Tạm dừng" : "Xem tiếp"}
        </button>
        <button
          type="button"
          onClick={() => {
            const next = (view + 1) % VIEWS.length;
            setView(next);
            set({ view: next, turn: [0, 0] });
          }}
          className={`${BUTTON} ${PLAIN}`}
        >
          Góc: {VIEWS[view].label}
        </button>
      </div>

      <div role="group" aria-label="Tốc độ" className="mt-2 flex items-center gap-2">
        <span className="shrink-0 pr-1 text-[13px] font-extrabold text-ink/60">Tốc độ</span>
        {SPEEDS.map((s) => (
          <Choice
            key={s}
            active={s === speed}
            onClick={() => {
              lastSpeed = s;
              setSpeed(s);
              set({ speed: s });
            }}
          >
            {s}x
          </Choice>
        ))}
      </div>
    </div>
  );
}
