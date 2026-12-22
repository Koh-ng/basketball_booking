import type { Move, Play, PlayerId, Point } from "@/content/training/plays";

export const RIM: Point = [50, 10.5];

export type Holder = PlayerId | "rim";
export type Frame = {
  text: string;
  from: Partial<Record<PlayerId, Point>>;
  to: Partial<Record<PlayerId, Point>>;
  moves: Partial<Record<PlayerId, Move>>;
  ballFrom: Holder;
  ballTo: Holder;
};

/** Khung 0 là đội hình ban đầu, mỗi khung sau là một bước. */
export function buildFrames(play: Play): Frame[] {
  const { text, ball, positions } = play.start;
  const frames: Frame[] = [
    { text, from: positions, to: positions, moves: {}, ballFrom: ball, ballTo: ball },
  ];
  for (const step of play.steps) {
    const prev = frames[frames.length - 1];
    const moves = step.moves ?? {};
    const to = { ...prev.to };
    for (const id of Object.keys(moves) as PlayerId[]) to[id] = moves[id]!.to;
    frames.push({
      text: step.text,
      from: prev.to,
      to,
      moves,
      ballFrom: prev.ballTo,
      ballTo: step.ball ?? prev.ballTo,
    });
  }
  return frames;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Điểm trên đường chạy (thẳng, hoặc cong bậc hai khi có `via`). */
export function pointOnMove(from: Point, move: Move, t: number): Point {
  const via = move.via ?? [mix(from[0], move.to[0], 0.5), mix(from[1], move.to[1], 0.5)];
  const at = (i: 0 | 1) =>
    (1 - t) ** 2 * from[i] + 2 * (1 - t) * t * via[i] + t ** 2 * move.to[i];
  return [at(0), at(1)];
}

export function playerAt(frame: Frame, id: PlayerId, t: number): Point {
  const from = frame.from[id]!;
  const move = frame.moves[id];
  return move ? pointOnMove(from, move, t) : from;
}

export function ballAt(frame: Frame, t: number): Point {
  const spot = (h: Holder): Point => {
    if (h === "rim") return RIM;
    const [x, y] = playerAt(frame, h, t);
    return [x + 4, y + 3.4];
  };
  if (frame.ballFrom === frame.ballTo) return spot(frame.ballTo);
  const a = spot(frame.ballFrom);
  const b = spot(frame.ballTo);
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
}

const num = (n: number) => n.toFixed(2);
const toPath = (pts: Point[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${num(x)} ${num(y)}`).join("");

/** Đường chạy; người đang giữ bóng thì vẽ gấp khúc để biết là dẫn bóng. */
export function movePath(from: Point, move: Move, dribble: boolean): string {
  const N = 40;
  // Dừng trước đích một đoạn để mũi tên không bị người chơi che mất.
  const dist = Math.hypot(move.to[0] - from[0], move.to[1] - from[1]);
  const gap = Math.min(5.6, dist / 2);
  let end = 1;
  while (end > 0.5) {
    const p = pointOnMove(from, move, end);
    if (Math.hypot(move.to[0] - p[0], move.to[1] - p[1]) >= gap) break;
    end -= 0.01;
  }
  const pts = Array.from({ length: N + 1 }, (_, i) =>
    pointOnMove(from, move, (i / N) * end),
  );
  if (!dribble) return toPath(pts);
  const last = N - 4; // đoạn cuối để thẳng cho mũi tên đúng hướng
  return toPath(
    pts.flatMap((p, i): Point[] => {
      if (i === 0 || i >= last) return [p];
      if (i % 2 === 0) return [];
      const q = pts[i + 1];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const side = i % 4 === 1 ? 1.3 : -1.3;
      return [[p[0] - ((q[1] - p[1]) / len) * side, p[1] + ((q[0] - p[0]) / len) * side]];
    }),
  );
}

/** Đoạn chuyền hoặc ném, chừa khoảng hở ở hai đầu cho khỏi đè lên người. */
export function passSegment(frame: Frame): [Point, Point] | null {
  if (frame.ballFrom === frame.ballTo || frame.ballFrom === "rim") return null;
  const a = frame.to[frame.ballFrom]!;
  const b = frame.ballTo === "rim" ? RIM : frame.to[frame.ballTo]!;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: Point = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const end = frame.ballTo === "rim" ? 3.4 : 6;
  return [
    [a[0] + u[0] * 6, a[1] + u[1] * 6],
    [b[0] - u[0] * end, b[1] - u[1] * end],
  ];
}

/** Vạch ngang ở cuối đường chạy của người đặt screen. */
export function screenBar(from: Point, move: Move): [Point, Point] {
  const p = pointOnMove(from, move, 0.96);
  const [x, y] = move.to;
  const len = Math.hypot(x - p[0], y - p[1]) || 1;
  const u: Point = [(x - p[0]) / len, (y - p[1]) / len];
  const c: Point = [x + u[0] * 5.4, y + u[1] * 5.4];
  return [
    [c[0] - u[1] * 4, c[1] + u[0] * 4],
    [c[0] + u[1] * 4, c[1] - u[0] * 4],
  ];
}
