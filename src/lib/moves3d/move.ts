import { frameAt, mirrorFrame, type Frame, type Prop, type Scene } from "./scene";

/** Góc máy: xoay quanh người, độ cao góc, khoảng cách, tầm nhìn, và nhìn lệch về rổ bao nhiêu (0 tới 1). */
export type Camera = [az: number, el: number, dist: number, y: number, toRim: number];

/** Phần cơ thể tô xanh để người xem chú ý. */
export type Focus = "legs" | "legL" | "legR" | "feet" | "handR" | "handL" | "hands" | "armR" | "armL" | "arms" | "body" | "head";

export type MoveStep = {
  /** Giây bắt đầu và kết thúc của bước. */
  t: number;
  end: number;
  /** Bấm vào bước thì chạy tới đây rồi dừng. */
  hold: number;
  focus: Focus[];
  cam: Camera;
  /** Mẹo ngắn dưới câu hướng dẫn. */
  tip: string;
};

export type Move = {
  duration: number;
  rim?: [number, number];
  props?: Prop[];
  /** Điểm máy quay nhìn lệch về khi không có rổ. */
  look?: [number, number];
  steps: MoveStep[];
  /** Khoảng tua chậm: [từ giây, tới giây, tốc độ]. */
  slow?: [number, number, number][];
  /** Những chỗ cắt cảnh, máy quay nhảy thẳng tới góc mới. */
  cuts?: number[];
  frame: (t: number) => Frame;
};

type Extra = Omit<Move, "frame" | "duration" | "rim" | "props">;

export const fromScene = (s: Scene, extra: Extra): Move => ({
  duration: s.duration,
  rim: s.rim,
  props: s.props,
  frame: (t) => frameAt(s, t),
  ...extra,
});

/** Ghép nhiều đoạn cảnh nối nhau, có thể lật trái phải từng đoạn. */
export function fromClips(
  clips: { scene: Scene; from: number; to: number; mirror?: boolean }[],
  extra: Extra,
): Move {
  const starts: number[] = [];
  let total = 0;
  for (const c of clips) {
    starts.push(total);
    total += c.to - c.from;
  }
  return {
    duration: total,
    rim: clips[0].scene.rim,
    props: clips[0].scene.props,
    cuts: starts.slice(1),
    frame: (t) => {
      let i = clips.length - 1;
      while (i > 0 && t < starts[i]) i--;
      const c = clips[i];
      const f = frameAt(c.scene, Math.min(c.to, c.from + t - starts[i]));
      return c.mirror ? mirrorFrame(f) : f;
    },
    ...extra,
  };
}
