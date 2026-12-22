import { clamp, Q, DEG, sample, smooth, V, type Key, type Vec3 } from "./math";
import type { Side } from "./rig";
import { handOnBall, mirrorPose, type Foot, type Hand, type Pose } from "./solve";

export const RIM_Y = 3.05;
export const RIM_R = 0.2286;
export const BALL_R = 0.121;
/** Mặt bảng nằm sau tâm rổ bao xa. */
export const BOARD_Z = RIM_R + 0.151;
const G = 9.81;

/**
 * Bàn tay theo thời gian. Toạ độ tính theo người: +Z là phía trước mặt,
 * +X là bên trái, gốc ở giữa hai chân.
 * - grip: áp vào bóng, chỉ cần hướng lòng bàn tay (n) và ngón tay (f)
 * - free: tay không
 * - drib: tay dẫn bóng, chờ ở (x, y, z) và nhấn theo bóng
 */
export type HandKey =
  | { grip: true; n: Vec3; f: Vec3 }
  | { free: Vec3; n: Vec3; f: Vec3 }
  | { drib: Vec3 };

/** Bước chân: từ lúc nhấc tới lúc đặt, chỗ đặt và hướng mũi chân trên sân. */
export type Step = {
  t0: number;
  t1: number;
  x: number;
  z: number;
  yaw?: number;
  /** Nhấc cao bao nhiêu mét ở giữa bước. */
  lift?: number;
};

/** Khoảng thời gian bóng không nằm trong tay. */
export type Free =
  | { t0: number; t1: number; kind: "drib"; floor?: [number, number] }
  | { t0: number; t1: number; kind: "arc"; from?: Vec3; via?: [number, Vec3][] }
  /** Bóng nằm yên một chỗ, ví dụ trong tay người chuyền. */
  | { t0: number; t1: number; kind: "at"; p: Vec3 }
  /** Có t1 thì sau đó bóng quay lại trong tay (dùng khi cắt cảnh). */
  | { t0: number; t1?: number; kind: "shot"; vy: number; bank?: [number, Vec3] };

export type Body = {
  /** [giây, x, z, hướng mặt] trên sân. */
  root: Key[];
  /** Các lần bật nhảy: [giây rời đất, độ cao]. */
  jumps?: [number, number][];
  feet: Record<Side, { x: number; z: number; yaw?: number; steps?: Step[] }>;
  /** [giây, cao hông, gập hông, gập ngực, xoay ngực, nghiêng ngực]. */
  body: Key[];
  /** [giây, ngửa (âm là nhìn lên), quay]. */
  head: Key[];
  hands: Record<Side, [number, HandKey][]>;
  elbows?: Partial<Record<Side, Key[]>>;
};

export type Prop = { kind: "cone"; x: number; z: number } | { kind: "wall"; z: number };

export type Scene = {
  duration: number;
  /** Tâm rổ [x, z] trên sân; bỏ trống thì không vẽ rổ. */
  rim?: [number, number];
  props?: Prop[];
  player: Body;
  other?: Body;
  /** Vị trí bóng khi còn trong tay, tính theo người. Không có thì không vẽ bóng. */
  hold?: Key[];
  free?: Free[];
};

export type Frame = {
  poses: Pose[];
  ball: Vec3 | null;
  spin: number;
  /** Độ rung của lưới. */
  swish: number;
};

export const airTime = (h: number) => 2 * Math.sqrt((2 * h) / G);
/** Thời điểm lên tới điểm cao nhất của cú bật. */
export const apex = (t0: number, h: number) => t0 + airTime(h) / 2;

function height(jumps: Body["jumps"], t: number) {
  for (const [t0, h] of jumps ?? []) {
    const u = t - t0;
    if (u > 0 && u < airTime(h)) return Math.sqrt(2 * G * h) * u - (G / 2) * u * u;
  }
  return 0;
}

function rootAt(b: Body, t: number) {
  const [x, z, yaw] = sample(b.root, t, 3);
  const q = Q.axis([0, 1, 0], yaw * DEG);
  const o: Vec3 = [x, height(b.jumps, t), z];
  return {
    yaw,
    dir: (v: Vec3) => Q.rot(q, v),
    world: (p: Vec3) => V.add(o, Q.rot(q, p)),
  };
}

function footAt(b: Body, side: Side, t: number): Foot {
  const f = b.feet[side];
  const air = height(b.jumps, t);
  let x = f.x;
  let z = f.z;
  let yaw = f.yaw ?? b.root[0][3] ?? 0;
  let y = 0;
  let heel = 0;
  for (const s of f.steps ?? []) {
    const push = s.lift === 0 ? 8 : 26;
    if (t < s.t0) {
      heel = push * smooth(t, s.t0 - 0.16, s.t0);
      break;
    }
    const to = s.yaw ?? yaw;
    if (t >= s.t1) {
      x = s.x;
      z = s.z;
      yaw = to;
      continue;
    }
    const u = smooth(t, s.t0, s.t1);
    const k = (t - s.t0) / (s.t1 - s.t0);
    x += (s.x - x) * u;
    z += (s.z - z) * u;
    yaw += (to - yaw) * u;
    y = (s.lift ?? 0.07) * Math.sin(k * Math.PI) + air;
    heel = push * (1 - smooth(k, 0.55, 1)) + (air > 0 ? 14 * Math.sin(k * Math.PI) : 0);
    break;
  }
  return [x, y, z, yaw, heel];
}

const ELBOW: Record<Side, Key[]> = { L: [[0, 0.75, -0.7, -0.25]], R: [[0, -0.75, -0.7, -0.25]] };

function handAt(keys: [number, HandKey][], t: number, ball: Vec3 | null): Hand {
  const at = (k: HandKey): Hand => {
    if ("free" in k) return { p: k.free, n: k.n, f: k.f };
    if ("grip" in k) return handOnBall(ball ?? [0, 1, 0.3], k.n, k.f);
    const [x, y, z] = k.drib;
    const near = ball ? clamp(1.6 - Math.hypot(ball[0] - x, ball[2] - z) / 0.2) : 0;
    const dip = clamp(y - (ball?.[1] ?? y), 0, 0.17) * near;
    return handOnBall([x, y - dip, z], [0, -1, 0.12], [0, -0.05, 1]);
  };
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const [ta, a] = keys[i];
  if (i === keys.length - 1 || t <= ta) return at(a);
  const [tb, b] = keys[i + 1];
  const u = smooth(t, ta, tb);
  const A = at(a);
  const B = at(b);
  const n = V.norm(V.mix(A.n, B.n, u));
  const f = V.norm(V.mix(A.f, B.f, u));
  if ("grip" in a && "grip" in b && ball) return handOnBall(ball, n, f);
  return { p: V.mix(A.p, B.p, u), n, f };
}

function poseOf(b: Body, t: number, ball: Vec3 | null): Pose {
  const r = rootAt(b, t);
  const [h, hipPitch, chestPitch, chestYaw, chestRoll] = sample(b.body, t, 5);
  const [look, turn] = sample(b.head, t, 2);
  const hand = (s: Side): Hand => {
    const l = handAt(b.hands[s], t, ball);
    return { p: r.world(l.p), n: r.dir(l.n), f: r.dir(l.f) };
  };
  const elbow = (s: Side) => r.dir(sample(b.elbows?.[s] ?? ELBOW[s], t, 3) as Vec3);
  return {
    pelvis: r.world([0, h, -(0.97 - h) * 0.45]),
    pelvisR: [hipPitch, r.yaw + chestYaw * 0.3, 0],
    chestR: [chestPitch, r.yaw + chestYaw, chestRoll],
    headR: [look, r.yaw + turn, 0],
    hand: { L: hand("L"), R: hand("R") },
    elbow: { L: elbow("L"), R: elbow("R") },
    foot: { L: footAt(b, "L", t), R: footAt(b, "R", t) },
    curl: 0.24,
  };
}

/** Bóng bay theo trọng lực từ a tới b trong khoảng thời gian `d`. */
function arc(a: Vec3, b: Vec3, d: number, u: number): Vec3 {
  const vy = (b[1] - a[1]) / d + (G * d) / 2;
  const k = u / d;
  return [a[0] + (b[0] - a[0]) * k, a[1] + vy * u - (G / 2) * u * u, a[2] + (b[2] - a[2]) * k];
}

function shotAt(p0: Vec3, rim: Vec3, s: Extract<Free, { kind: "shot" }>, t: number) {
  let from = p0;
  let vy = s.vy;
  let u = t - s.t0;
  let flight = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (rim[1] - p0[1])))) / G;
  if (s.bank) {
    const [d, hit] = s.bank;
    if (u < d) return { ball: arc(p0, hit, d, u), swish: 0 };
    from = hit;
    u -= d;
    vy = 0.1;
    flight = (vy + Math.sqrt(vy * vy + 2 * G * (hit[1] - rim[1]))) / G;
  }
  if (u < flight) return { ball: arc(from, rim, flight, u), swish: 0 };
  // Lưới hãm bóng lại, rồi bóng rơi xuống và nảy vài lần.
  const w = u - flight;
  const slow = 0.22;
  const vNet = (vy - G * flight) * 0.45;
  const yNet = rim[1] + vNet * slow - slow * slow;
  const vOut = vNet - 2 * slow;
  let y = rim[1] + vNet * w - w * w;
  if (w >= slow) {
    let k = w - slow;
    let v = Math.sqrt(vOut * vOut + 2 * G * (yNet - BALL_R));
    const land = (vOut + v) / G;
    y = yNet + vOut * k - (G / 2) * k * k;
    if (k > land) {
      k -= land;
      y = BALL_R;
      for (let i = 0; i < 9; i++) {
        v *= 0.64;
        const d = (2 * v) / G;
        if (k < d) {
          y = BALL_R + v * k - (G / 2) * k * k;
          break;
        }
        k -= d;
      }
    }
  }
  return { ball: [rim[0], y, rim[2] - Math.min(w, 0.5) * 0.2] as Vec3, swish: netShake(w) };
}

const netShake = (w: number) => {
  if (w < 0 || w > 1.4) return 0;
  if (w < 0.18) return -0.9 * Math.sin(((w / 0.18) * Math.PI) / 2);
  return -0.9 * Math.exp(-(w - 0.18) * 5) * Math.cos((w - 0.18) * 14);
};

/** Dựng một khung hình của cảnh tại thời điểm t. */
export function frameAt(s: Scene, t: number): Frame {
  const held = (at: number): Vec3 =>
    rootAt(s.player, at).world(sample(s.hold!, at, 3) as Vec3);
  let ball: Vec3 | null = null;
  let local: Vec3 | null = null;
  let spin = 0;
  let swish = 0;
  if (s.hold) {
    ball = held(t);
    local = sample(s.hold, t, 3) as Vec3;
    const f = s.free?.findLast((x) => t > x.t0 && (x.t1 === undefined || t < x.t1));
    if (f?.kind === "shot") {
      const r = shotAt(held(f.t0), [s.rim![0], RIM_Y, s.rim![1]], f, t);
      ball = r.ball;
      swish = r.swish;
      spin = -Math.min(t - f.t0, 1.4) * 13;
    } else if (f?.kind === "at") {
      ball = f.p;
    } else if (f?.kind === "drib") {
      const a = held(f.t0);
      const b = held(f.t1);
      const k = (t - f.t0) / (f.t1 - f.t0);
      const v = Math.abs(2 * k - 1);
      const top = k < 0.5 ? a[1] : b[1];
      const mid = f.floor ? rootAt(s.player, (f.t0 + f.t1) / 2).world([f.floor[0], 0, f.floor[1]]) : V.mix(a, b, 0.5);
      const side = k < 0.5 ? V.mix(a, mid, 2 * k) : V.mix(mid, b, 2 * k - 1);
      ball = [side[0], BALL_R + (top - BALL_R) * (1 - (1 - v) ** 1.8), side[2]];
      spin = t * 5;
    } else if (f?.kind === "arc") {
      const pts: [number, Vec3][] = [[f.t0, f.from ?? held(f.t0)], ...(f.via ?? []), [f.t1, held(f.t1)]];
      let i = 0;
      while (pts[i + 1][0] < t) i++;
      ball = arc(pts[i][1], pts[i + 1][1], pts[i + 1][0] - pts[i][0], t - pts[i][0]);
      spin = -(t - f.t0) * 9;
      if (s.rim) {
        for (const [tv, p] of f.via ?? []) {
          if (Math.hypot(p[0] - s.rim[0], p[2] - s.rim[1]) < 0.05 && Math.abs(p[1] - RIM_Y) < 0.05) {
            swish = netShake(t - tv);
          }
        }
      }
    }
    if (f) {
      const r = rootAt(s.player, t);
      const o = r.world([0, 0, 0]);
      const d = V.sub(ball, o);
      const x = r.dir([1, 0, 0]);
      const z = r.dir([0, 0, 1]);
      if (f.kind === "drib") local = [V.dot(d, x), d[1], V.dot(d, z)];
      else local = sample(s.hold, t, 3) as Vec3;
    }
  }
  const poses = [poseOf(s.player, t, local)];
  if (s.other) poses.push(poseOf(s.other, t, null));
  return { poses, ball, spin, swish };
}

export function mirrorFrame(f: Frame): Frame {
  return {
    ...f,
    poses: f.poses.map(mirrorPose),
    ball: f.ball && [-f.ball[0], f.ball[1], f.ball[2]],
  };
}
