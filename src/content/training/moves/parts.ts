import { sample, smooth, type Key, type Vec3 } from "@/lib/moves3d/math";
import type { Side } from "@/lib/moves3d/rig";
import { airTime, apex, type Body, type Free, type HandKey, type Step } from "@/lib/moves3d/scene";

/** Các mảnh dùng lại giữa nhiều động tác. Toạ độ theo người, xem scene.ts. */

export const grip = (n: Vec3, f: Vec3): HandKey => ({ grip: true, n, f });
export const free = (p: Vec3, n: Vec3, f: Vec3): HandKey => ({ free: p, n, f });
export const drib = (x: number, y: number, z: number): HandKey => ({ drib: [x, y, z] });

const flip = (v: Vec3): Vec3 => [-v[0], v[1], v[2]];
/** Lật một kiểu cầm từ tay phải sang tay trái. */
export const mirror = (k: HandKey): HandKey => {
  if ("drib" in k) return { drib: flip(k.drib) };
  if ("free" in k) return { free: flip(k.free), n: flip(k.n), f: flip(k.f) };
  return { grip: true, n: flip(k.n), f: flip(k.f) };
};

/** Cầm bóng hai bên bằng hai tay. */
export const HOLD_R = grip([0.93, 0.12, 0.3], [-0.05, 0.65, 0.75]);
export const HOLD_L = mirror(HOLD_R);
/** Tư thế sẵn sàng ném: bóng nằm trên tay phải, tay trái giữ bên cạnh. */
export const SET_R = grip([0.05, 0.86, 0.5], [-0.12, 0.48, -0.87]);
export const SET_L = grip([-1, 0.05, 0.1], [0, 0.95, 0.12]);
const RELEASE_R = grip([0, 0.5, 0.866], [0, 0.866, -0.5]);
/** Buông tay tự nhiên hai bên hông. */
export const REST_R = free([-0.33, 0.98, 0.08], [0.85, -0.1, -0.3], [0, -0.92, 0.35]);
export const REST_L = mirror(REST_R);
/** Tay che bóng khi dẫn. */
export const GUARD_L = free([0.36, 1.12, 0.32], [-0.2, -0.3, 0.9], [-0.35, 0.75, 0.4]);
export const GUARD_R = mirror(GUARD_L);
/** Tay phòng thủ dang rộng. */
export const DEF_R = free([-0.56, 1.12, 0.3], [0.1, 0.05, 1], [-0.45, 0.85, 0.1]);
export const DEF_L = mirror(DEF_R);
/** Tay giơ thẳng để chắn bóng. */
export const UP_R = free([-0.2, 1.93, 0.18], [0, -0.1, 1], [-0.05, 1, 0.05]);
export const UP_L = mirror(UP_R);

export const CHEST: Vec3 = [0, 1.17, 0.35];

const key = (t: number, p: readonly number[]): Key => [t, ...p];

/** Đứng yên phòng thủ, dùng cho người kèm. */
export function defender(x: number, z: number, yaw = 180, extra: Partial<Body> = {}): Body {
  const a = (yaw * Math.PI) / 180;
  const w = 0.25;
  const fx = Math.sin(a) * 0.08;
  const fz = Math.cos(a) * 0.08;
  return {
    root: [[0, x, z, yaw]],
    feet: {
      L: { x: x + Math.cos(a) * w + fx, z: z - Math.sin(a) * w + fz, yaw: yaw + 12 },
      R: { x: x - Math.cos(a) * w + fx, z: z + Math.sin(a) * w + fz, yaw: yaw - 12 },
    },
    body: [[0, 0.8, 20, 14], [0.8, 0.78, 21, 15], [1.6, 0.8, 20, 14]],
    head: [[0, -4, 0]],
    hands: { L: [[0, DEF_L]], R: [[0, DEF_R]] },
    ...extra,
  };
}

/** Hai chân đứng song song ở vị trí của người. */
export const stance = (x = 0, z = 0, width = 0.16, yaw = 0) => {
  const a = (yaw * Math.PI) / 180;
  const side = (m: number) => ({
    x: x + Math.cos(a) * width * m + Math.sin(a) * 0.08,
    z: z - Math.sin(a) * width * m + Math.cos(a) * 0.08,
    yaw: yaw + m * 6,
  });
  return { L: side(1), R: side(-1) };
};

/** Bước nhảy hai chân cùng lúc, đáp ở chỗ người sẽ đứng. */
export const land = (t0: number, h: number, x: number, z: number, yaw = 0, width = 0.16): Record<Side, Step> => {
  const s = stance(x, z, width, yaw);
  const t1 = t0 + airTime(h);
  return {
    L: { t0, t1, lift: 0.04, ...s.L },
    R: { t0, t1, lift: 0.06, ...s.R },
  };
};

/** Tự đặt bước chân luân phiên theo đường đi của người. */
export function gait(
  root: Key[],
  t0: number,
  t1: number,
  stride: number,
  first: Side,
  { width = 0.12, lift = 0.09 } = {},
): Record<Side, Step[]> {
  const steps: Record<Side, Step[]> = { L: [], R: [] };
  let side = first;
  for (let t = t0; t < t1 - 1e-3; t += stride) {
    const [x, z, yaw] = sample(root, t + stride * 1.5, 3);
    const a = (yaw * Math.PI) / 180;
    const m = side === "L" ? 1 : -1;
    steps[side].push({
      t0: t,
      t1: t + stride,
      x: x + Math.cos(a) * width * m + Math.sin(a) * 0.08,
      z: z - Math.sin(a) * width * m + Math.cos(a) * 0.08,
      yaw: yaw + m * 5,
      lift,
    });
    side = side === "L" ? "R" : "L";
  }
  return steps;
}

/** Đường đi của người khi xoay quanh một chân trụ đứng yên. */
export function orbit(
  pivot: [number, number],
  foot: Side,
  t0: number,
  t1: number,
  yaw0: number,
  yaw1: number,
  width = 0.16,
): Key[] {
  const m = foot === "L" ? 1 : -1;
  return Array.from({ length: 9 }, (_, i) => {
    const k = i / 8;
    const yaw = yaw0 + (yaw1 - yaw0) * smooth(k, 0, 1);
    const a = (yaw * Math.PI) / 180;
    const x = pivot[0] - Math.cos(a) * width * m - Math.sin(a) * 0.08;
    const z = pivot[1] + Math.sin(a) * width * m - Math.cos(a) * 0.08;
    return [t0 + (t1 - t0) * k, x, z, yaw];
  });
}

/** Một chuỗi lần dẫn bóng đều nhau. */
export const bounces = (t0: number, n: number, period: number, floor?: [number, number]): Free[] =>
  Array.from({ length: n }, (_, i) => ({
    t0: t0 + i * period + period * 0.12,
    t1: t0 + (i + 1) * period - period * 0.02,
    kind: "drib" as const,
    floor,
  }));

/**
 * Cú nhảy ném đầy đủ: gom bóng ở t0, bật ở tk, thả bóng gần điểm cao nhất,
 * rồi đáp xuống. `back` là độ ngả người ra sau tính bằng độ.
 */
export function jumpShot(
  t0: number,
  tk: number,
  h: number,
  vy: number,
  { back = 0, from = CHEST, chest = 0 }: { back?: number; from?: Vec3; chest?: number } = {},
) {
  const rel = apex(tk, h) - 0.02;
  const down = tk + airTime(h);
  const reach = 2.17 - back * 0.0025;
  const rz = 0.31 - back * 0.006;
  const load = Math.max(t0 + 0.05, tk - 0.36);
  const wrist: Vec3 = [-0.135, reach - 0.15, rz - 0.09];
  const followR = free(wrist, [0, -0.8, 0.6], [0, 0.6, 0.8]);
  const lateR = free([-0.14, 1.9, 0.3], [0, -0.8, 0.6], [0, 0.6, 0.8]);
  return {
    release: rel,
    down,
    hold: [
      key(t0, from),
      [load, -0.09, 1.3, 0.33],
      [tk, -0.12, 1.83, 0.25],
      [rel, -0.12, reach, rz],
    ] as Key[],
    free: { t0: rel, kind: "shot" as const, vy },
    R: [
      [t0, HOLD_R],
      [load, grip([0.4, 0.7, 0.5], [-0.2, 0.6, -0.4])],
      [tk, SET_R],
      [rel, RELEASE_R],
      [rel + 0.2, followR],
      [down, followR],
      [down + 0.3, lateR],
      [down + 0.9, lateR],
      [down + 1.6, REST_R],
    ] as [number, HandKey][],
    L: [
      [t0, HOLD_L],
      [tk, SET_L],
      [rel - 0.12, SET_L],
      [rel + 0.2, free([0.06, 1.9, rz - 0.06], [-0.9, -0.1, 0.35], [0, 0.95, 0.3])],
      [down + 0.3, free([0.1, 1.76, 0.3], [-0.9, -0.1, 0.35], [0, 0.95, 0.3])],
      [down + 0.9, free([0.12, 1.72, 0.32], [-0.9, -0.1, 0.35], [0, 0.95, 0.3])],
      [down + 1.6, REST_L],
    ] as [number, HandKey][],
    body: [
      [t0, 0.86, 15, 15, chest],
      [load, 0.77, 19, 15, 4],
      [tk, 1.0, -2 - back * 0.4, -back * 0.4, 9, -2],
      [rel, 1.0, -3 - back * 0.8, -2 - back, 9, -3],
      [down, 0.98, -back * 0.5, -back * 0.6, 7, -2],
      [down + 0.26, 0.82, 14, 8, 5, -1],
      [down + 0.9, 0.93, 5, 3, 4],
      [down + 1.6, 0.955, 4, 3],
    ] as Key[],
    head: [
      [t0, -10, 0],
      [tk, -15, -2],
      [rel, -20, -2],
      [down + 0.9, -18, -2],
      [down + 1.6, -8, 0],
    ] as Key[],
    elbowR: [
      [t0, -0.75, -0.7, -0.2],
      [tk, -0.2, -1, 0.3],
      [down + 0.9, -0.3, -0.8, 0.5],
      [down + 1.6, -0.6, -0.4, -0.8],
    ] as Key[],
    elbowL: [
      [t0, 0.75, -0.7, -0.2],
      [tk, 0.9, -0.6, 0.35],
      [down + 0.9, 0.9, -0.5, 0.3],
      [down + 1.6, 0.6, -0.4, -0.8],
    ] as Key[],
  };
}

/** Lên rổ một tay phải: bật ở tk, đưa bóng lên và chạm bảng. */
export function layupFinish(t0: number, tk: number, h: number, from: Vec3) {
  const rel = apex(tk, h);
  const down = tk + airTime(h);
  const under = grip([0.1, 0.75, 0.65], [-0.05, 0.62, -0.75]);
  return {
    release: rel,
    down,
    hold: [key(t0, from), [tk - 0.05, -0.1, 1.42, 0.32], [rel, -0.16, 2.2, 0.3]] as Key[],
    R: [
      [t0, HOLD_R],
      [tk - 0.05, grip([0.5, 0.6, 0.6], [-0.1, 0.7, -0.3])],
      [rel - 0.08, under],
      [rel, grip([0.05, 0.6, 0.8], [0, 0.8, -0.6])],
      [rel + 0.18, free([-0.2, 2.02, 0.24], [0.1, -0.5, 0.85], [0, 0.85, 0.5])],
      [down + 0.1, free([-0.24, 1.75, 0.34], [0.1, -0.6, 0.8], [0, 0.8, 0.6])],
      [down + 0.8, REST_R],
    ] as [number, HandKey][],
    L: [
      [t0, HOLD_L],
      [tk, HOLD_L],
      [rel - 0.12, free([0.24, 1.6, 0.36], [-0.3, 0, 0.9], [-0.3, 0.9, 0.1])],
      [down, free([0.3, 1.35, 0.36], [-0.3, -0.3, 0.9], [-0.2, 0.8, 0.4])],
      [down + 0.8, REST_L],
    ] as [number, HandKey][],
    body: [
      [t0, 0.86, 12, 14],
      [tk - 0.12, 0.82, 12, 12],
      [tk, 1.0, 0, 0, 10],
      [rel, 1.0, -2, -3, 16, 6],
      [down, 0.97, 4, 4, 8],
      [down + 0.24, 0.82, 16, 14, 2],
      [down + 0.8, 0.95, 5, 4],
    ] as Key[],
    head: [[t0, -14, 0], [tk, -22, 0], [rel, -28, -4], [down, -24, 0], [down + 0.8, -10, 0]] as Key[],
  };
}

/** Bỏ các khung hình của `a` từ lúc `b` bắt đầu rồi nối `b` vào. */
export const join = <T extends readonly [number, ...unknown[]] | Key>(a: T[], b: T[]): T[] => [
  ...a.filter((k) => (k[0] as number) < (b[0][0] as number) - 1e-6),
  ...b,
];
