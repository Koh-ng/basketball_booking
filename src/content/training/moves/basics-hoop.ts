import type { Key, Vec3 } from "@/lib/moves3d/math";
import { fromClips, fromScene, type Move } from "@/lib/moves3d/move";
import { airTime, BOARD_Z, BALL_R, type HandKey, type Scene, type Step } from "@/lib/moves3d/scene";
import {
  bounces, CHEST, drib, free, gait, grip, GUARD_L, HOLD_L, HOLD_R, join, jumpShot, land, layupFinish, mirror, orbit, REST_L, REST_R, stance,
} from "./parts";

/** Điểm bóng chạm bảng, tính theo tâm rổ. */
const bankSpot = (rim: [number, number], dx: number, y = 3.5): Vec3 => [rim[0] + dx, y, rim[1] + BOARD_Z - BALL_R];

/* ---------- lên rổ ---------- */
/** Rổ nằm ở x = 0 để lật trái phải vẫn đúng chỗ; người chạy từ bên phải vào. */
const LAY_RIM: [number, number] = [0, 1.75];
const LAY_X = -0.62;
const LAY_H = 0.42;
/** Hai bước phải, trái rồi bật bằng chân trái, bắt đầu từ thế cầm bóng. */
function layup(t0: number, stride: number, walkIn: boolean): Scene {
  const tk = t0 + stride * 2;
  const down = tk + airTime(LAY_H);
  const f = layupFinish(t0 + stride * 0.4, tk, LAY_H, [-0.16, 1.1, 0.3]);
  const run = walkIn ? 1.5 : 1.9;
  const startZ = walkIn ? -1.6 : -3.5;
  const root: Key[] = [
    [0, LAY_X, startZ, 10],
    ...(walkIn ? ([[t0 - 0.1, LAY_X, startZ, 10]] as Key[]) : []),
    [t0, LAY_X, walkIn ? -1.57 : -1.6, 10],
    [tk, LAY_X + 0.12, 0, 14],
    [down, LAY_X + 0.26, run * 0.5, 14],
    [down + 0.7, LAY_X + 0.28, 0.96, 14],
  ];
  const a: Step = { t0, t1: t0 + stride * 0.85, x: LAY_X - 0.06, z: -0.78, yaw: 8, lift: 0.12 };
  const b: Step = { t0: t0 + stride, t1: tk - 0.1, x: LAY_X + 0.16, z: 0.06, yaw: 8, lift: 0.1 };
  const before = walkIn ? { L: [], R: [] } : gait(root, 0.1, t0 - 0.05, (t0 - 0.1) / 6, "R");
  const start = stance(LAY_X, startZ);
  return {
    duration: down + 1.5,
    rim: LAY_RIM,
    player: {
      root,
      jumps: [[tk, LAY_H]],
      feet: {
        L: { ...start.L, steps: [...before.L, b, { t0: tk, t1: down, x: LAY_X + 0.4, z: 0.9, yaw: 14, lift: 0.05 }] },
        R: { ...start.R, steps: [...before.R, a, { t0: tk - 0.26, t1: down + 0.02, x: LAY_X + 0.06, z: 1.0, yaw: 10, lift: 0.4 }] },
      },
      body: join<Key>(walkIn ? [[0, 0.9, 8, 8]] : [[0, 0.86, 16, 18]], f.body),
      head: join<Key>([[0, -10, 0]], f.head),
      hands: {
        R: join<[number, HandKey]>(walkIn ? [[0, HOLD_R]] : [[0, drib(-0.32, 0.9, 0.34)], [t0 - 0.15, drib(-0.32, 0.9, 0.34)]], f.R),
        L: join<[number, HandKey]>(walkIn ? [[0, HOLD_L]] : [[0, GUARD_L], [t0 - 0.2, GUARD_L]], f.L),
      },
    },
    hold: join<Key>(walkIn ? [[0, -0.05, 1.1, 0.32]] : [[0, -0.32, 0.9, 0.34], [t0 - 0.12, -0.32, 0.9, 0.34]], f.hold),
    free: [
      ...(walkIn ? [] : bounces(0, 4, (t0 - 0.1) / 4)),
      { t0: f.release, kind: "shot", vy: 0, bank: [0.34, bankSpot(LAY_RIM, -0.17)] },
    ],
  };
}
const layWalk = layup(1.4, 0.85, true);
const layRun = layup(1.9, 0.42, false);
const walkJump = 1.4 + 1.7;
export const layupMove: Move = fromClips(
  [
    { scene: layWalk, from: 0, to: layWalk.duration - 0.3 },
    { scene: layRun, from: 0, to: layRun.duration - 0.2 },
    { scene: layWalk, from: 0.8, to: layWalk.duration, mirror: true },
  ],
  (() => {
    const A = layWalk.duration - 0.3;
    const B = A + layRun.duration - 0.2;
    const C = B + layWalk.duration - 0.8;
    return {
      slow: [[walkJump - 0.1, walkJump + 0.75, 0.4]] as [number, number, number][],
      steps: [
        { t: 0, end: walkJump + 0.12, hold: walkJump + 0.1, focus: ["legs"] as const, cam: [-108, 6, 6, 1.05, 0.14] as const, tip: "Nhịp là phải, trái, bật. Đếm thành tiếng cho dễ nhớ." },
        { t: walkJump + 0.12, end: A, hold: walkJump + 0.42, focus: ["armR"] as const, cam: [-120, 3, 8.2, 1.85, 0.45] as const, tip: "Gối phải kéo lên cùng lúc với tay phải." },
        { t: A, end: B, hold: B - 0.4, focus: ["legs"] as const, cam: [-112, 5, 9, 1.75, 0.25] as const, tip: "Gom bóng bằng hai tay ngay trước bước đầu tiên." },
        { t: B, end: C, hold: C - 0.2, focus: ["armL"] as const, cam: [120, 4, 8.4, 1.8, 0.32] as const, tip: "Bên trái: bước trái, bước phải, bật chân phải, tay trái." },
      ].map((s) => ({ ...s, focus: [...s.focus], cam: [...s.cam] as [number, number, number, number, number] })),
    };
  })(),
);

/* ---------- ném gần rổ ---------- */
const FORM_RIM: [number, number] = [-0.12, 1.27];
const setR = grip([0.05, 0.86, 0.5], [-0.12, 0.48, -0.87]);
const setL = grip([-1, 0.05, 0.1], [0, 0.95, 0.12]);
const followR = free([-0.14, 2.07, 0.33], [0, -0.8, 0.6], [0, 0.6, 0.8]);
const followL = free([0.05, 1.93, 0.33], [-1, 0.05, 0.1], [0, 0.95, 0.3]);
export const formShooting: Move = fromScene(
  {
    duration: 10.2,
    rim: FORM_RIM,
    player: {
      root: [[0, 0, 0, 0], [7.9, 0, 0, 0], [9.1, 0, -0.4, 0], [10.2, 0, -0.4, 0]],
      feet: {
        R: { x: -0.16, z: 0.12, yaw: -4, steps: [{ t0: 7.95, t1: 8.5, x: -0.16, z: -0.28 }] },
        L: { x: 0.16, z: 0.06, yaw: 8, steps: [{ t0: 8.5, t1: 9.05, x: 0.16, z: -0.34 }] },
      },
      body: [
        [0, 0.96, 4, 5], [0.5, 0.96, 4, 5], [1.5, 0.8, 19, 16], [2.6, 0.8, 19, 16], [3.6, 0.84, 14, 5, 10], [4.9, 0.84, 14, 5, 10],
        [5.35, 0.79, 18, 8, 9], [5.95, 0.985, 2, -1, 10, -3], [7.4, 0.975, 2, 0, 10, -3], [8.2, 0.9, 9, 8], [9.4, 0.955, 4, 4], [10.2, 0.955, 4, 4],
      ],
      head: [[0, -8, 0], [2.6, -9, 0], [3.6, -16, -3], [5.4, -16, -3], [6.1, -24, -3], [7, -22, -3], [8.4, -8, 0]],
      hands: {
        R: [[0, HOLD_R], [2.6, HOLD_R], [3.6, setR], [5.7, setR], [6, grip([0, 0.5, 0.866], [0, 0.866, -0.5])], [6.22, followR], [7.4, followR], [8.4, REST_R]],
        L: [[0, HOLD_L], [2.6, HOLD_L], [3.6, setL], [5.62, setL], [6.05, followL], [7.4, followL], [8.4, REST_L]],
      },
      elbows: {
        R: [[0, -0.75, -0.7, -0.2], [2.6, -0.75, -0.7, -0.2], [3.6, -0.18, -1, 0.25], [5.5, -0.18, -1, 0.25], [6, -0.3, -0.8, 0.5], [7.4, -0.3, -0.8, 0.5], [8.4, -0.6, -0.4, -0.8]],
        L: [[0, 0.75, -0.7, -0.2], [2.6, 0.75, -0.7, -0.2], [3.6, 0.9, -0.6, 0.35], [7.4, 0.9, -0.5, 0.3], [8.4, 0.6, -0.4, -0.8]],
      },
    },
    hold: [[0, 0, 1.16, 0.34], [0.5, 0, 1.16, 0.34], [1.5, 0, 1.06, 0.36], [2.6, 0, 1.06, 0.36], [3.6, -0.12, 1.8, 0.275], [4.9, -0.12, 1.8, 0.275], [5.35, -0.12, 1.72, 0.28], [5.72, -0.12, 1.94, 0.3], [6, -0.12, 2.2, 0.38]],
    free: [{ t0: 6, kind: "shot", vy: 4.5 }],
  },
  {
    slow: [[5.45, 6.75, 0.5]],
    steps: [
      { t: 0, end: 2.4, hold: 1.7, focus: ["legs"], cam: [-50, 7, 4.6, 0.98, 0], tip: "Hai chân rộng bằng vai, mũi chân hướng về rổ." },
      { t: 2.4, end: 5, hold: 4.3, focus: ["armR"], cam: [-62, 3, 2.9, 1.5, 0.06], tip: "Khuỷu tay ném nằm ngay dưới bóng, cổ tay gập ra sau." },
      { t: 5, end: 7.7, hold: 6.7, focus: ["armR"], cam: [-72, 2, 8.2, 1.85, 0.48], tip: "Giữ nguyên tay trên cao cho tới khi bóng tới rổ." },
      { t: 7.7, end: 10.2, hold: 9.6, focus: ["legs", "feet"], cam: [-62, 7, 7.8, 1.75, 0.45], tip: "Giữ đúng động tác cũ, chỉ đổi khoảng cách." },
    ],
  },
);

/* ---------- bắt bóng rồi ném ---------- */
const CS_RIM: [number, number] = [-0.12, 3.9];
const js = jumpShot(4.15, 4.85, 0.3, 6.1);
const READY_R = free([-0.17, 1.3, 0.42], [0.35, 0.05, 0.95], [-0.15, 1, 0.1]);
const PASSER: Vec3 = [2.35, 1.35, 1.75];
const passStance = stance(2.6, 1.9, 0.18, 235);
export const catchAndShoot: Move = fromScene(
  {
    duration: 11.6,
    rim: CS_RIM,
    player: {
      root: [[0, 0, 0, 0]],
      jumps: [[4.85, 0.3]],
      feet: {
        L: { ...stance().L, steps: [{ t0: 3.62, t1: 3.92, x: 0.16, z: 0.1, lift: 0.05 }, land(4.85, 0.3, 0, 0).L] },
        R: { ...stance().R, steps: [{ t0: 3.92, t1: 4.2, x: -0.16, z: 0.12, lift: 0.05 }, land(4.85, 0.3, 0, 0).R] },
      },
      body: [...join<Key>([[0, 0.95, 4, 4], [1.8, 0.95, 4, 4], [2.7, 0.82, 18, 15, 14], [3.6, 0.82, 18, 15, 14]], js.body), [8.28, 0.955, 4, 3], [8.3, 0.86, 14, 14], [11.6, 0.86, 14, 14]],
      head: [...join<Key>([[0, 0, 0], [1.8, 0, 0], [2.5, 0, 46], [3.7, 0, 46], [4.1, -10, 6]], js.head), [8.28, -8, 0], [8.3, 0, 0], [11.6, 0, 0]],
      hands: {
        R: [...join<[number, HandKey]>([[0, REST_R], [1.8, REST_R], [2.6, READY_R], [3.75, READY_R], [3.95, HOLD_R]], js.R), [8.28, REST_R], [8.3, HOLD_R], [9, HOLD_R], [9.25, READY_R], [10.2, READY_R], [10.45, HOLD_R], [11.6, HOLD_R]],
        L: [...join<[number, HandKey]>([[0, REST_L], [1.8, REST_L], [2.6, mirror(READY_R)], [3.75, mirror(READY_R)], [3.95, HOLD_L]], js.L), [8.28, REST_L], [8.3, HOLD_L], [9, HOLD_L], [9.25, mirror(READY_R)], [10.2, mirror(READY_R)], [10.45, HOLD_L], [11.6, HOLD_L]],
      },
      elbows: { R: [...js.elbowR, [8.28, -0.6, -0.4, -0.8], [8.3, -0.75, -0.7, -0.2]], L: [...js.elbowL, [8.28, 0.6, -0.4, -0.8], [8.3, 0.75, -0.7, -0.2]] },
    },
    other: {
      root: [[0, 2.6, 1.9, 235]],
      feet: passStance,
      body: [[0, 0.88, 10, 10], [3.0, 0.86, 10, 6], [3.3, 0.88, 14, 16], [4.4, 0.9, 8, 8]],
      head: [[0, 0, 0]],
      hands: {
        R: [[0, free([-0.14, 1.32, 0.2], [0.9, 0, 0.3], [0, 0.6, 0.8])], [3.0, free([-0.14, 1.32, 0.18], [0.9, 0, 0.4], [0, 0.7, 0.7])], [3.25, free([-0.13, 1.33, 0.52], [-0.6, -0.3, 0.6], [0.1, 0, 1])], [3.9, free([-0.13, 1.33, 0.52], [-0.6, -0.3, 0.6], [0.1, 0, 1])], [4.8, REST_R]],
        L: [[0, free([0.14, 1.32, 0.2], [-0.9, 0, 0.3], [0, 0.6, 0.8])], [3.0, free([0.14, 1.32, 0.18], [-0.9, 0, 0.4], [0, 0.7, 0.7])], [3.25, free([0.13, 1.33, 0.52], [0.6, -0.3, 0.6], [-0.1, 0, 1])], [3.9, free([0.13, 1.33, 0.52], [0.6, -0.3, 0.6], [-0.1, 0, 1])], [4.8, REST_L]],
      },
    },
    hold: [...join<Key>([[0, ...CHEST], [3.85, 0.02, 1.28, 0.47], [4.0, 0, 1.24, 0.4]], js.hold), [8.28, -0.12, 2.17, 0.31], [8.3, 0, 1.15, 0.33], [8.7, 0, 1.0, 0.34], [9.05, 0, 1.18, 0.46], [10.3, 0, 1.18, 0.44], [10.8, 0, 1.2, 0.34], [11.6, 0, 1.2, 0.34]],
    free: [
      { t0: -1, t1: 3.2, kind: "at", p: PASSER },
      { t0: 3.2, t1: 3.85, kind: "arc", from: PASSER },
      { ...js.free, t1: 8.3 },
      { t0: 9.05, t1: 10.3, kind: "arc", via: [[9.62, [0, 0.121, 1.05]]] },
    ],
  },
  {
    slow: [[3.2, 4.0, 0.7], [4.7, 5.9, 0.5]],
    cuts: [8.3],
    steps: [
      { t: 0, end: 1.8, hold: 1.5, focus: [], cam: [-158, 12, 9.8, 1.65, 0.34], tip: "Đứng ở khoảng cách bạn ném tới mà không phải gồng." },
      { t: 1.8, end: 3.7, hold: 3.1, focus: ["legs", "hands"], cam: [-52, 6, 5.4, 1.05, 0], tip: "Mắt nhìn người chuyền, mười ngón tay xoè ra." },
      { t: 3.7, end: 8.3, hold: 5.3, focus: ["feet"], cam: [-114, 4, 10.4, 2.05, 0.53], tip: "Chân trái chạm trước, chân phải theo sau, rồi bật." },
      { t: 8.3, end: 11.6, hold: 11, focus: ["hands"], cam: [-68, 6, 5.6, 1, 0.08], tip: "Xoáy ngược giúp bóng nảy lên và quay về tay bạn." },
    ],
  },
);

/* ---------- ném dưới rổ hai bên ---------- */
const MK_RIM: [number, number] = [0, 0.42];
const MH = 0.16;
const HIGH: Vec3 = [0, 1.98, 0.32];
const HIGH_R = grip([0.9, 0.25, 0.25], [0, 0.95, 0.1]);
const HIGH_L = mirror(HIGH_R);
const mkRoot: Key[] = [[0, 0, 0, 0], [1.9, 0, 0, 0]];
const mkFeet: { L: Step[]; R: Step[] } = { L: [], R: [] };
const mkHold: Key[] = [[0, 0, 1.5, 0.32], [1.2, ...HIGH]];
const mkR: [number, HandKey][] = [[0, HOLD_R], [1.2, HIGH_R]];
const mkL: [number, HandKey][] = [[0, HOLD_L], [1.2, HIGH_L]];
const mkBody: Key[] = [[0, 0.93, 6, 5], [1.8, 0.88, 10, 6]];
const mkJumps: [number, number][] = [];
const mkFree: Scene["free"] = [];
const MK = [2.5, 4.6, 6.7, 8.8];
MK.forEach((tk, i) => {
  const s = i % 2 ? 1 : -1; // tay phải trước, rồi tay trái
  const x = s * 0.36;
  const inner = s < 0 ? "L" : "R";
  const outer = s < 0 ? "R" : "L";
  const down = tk + airTime(MH);
  const rel = tk + airTime(MH) / 2;
  mkRoot.push([tk - 0.55, i ? -s * 0.14 : 0, 0, i ? s * 4 : 0], [tk, x, 0.0, -s * 14], [down, x, 0.02, -s * 14], [down + 0.2, x, 0, -s * 12], [tk + 1.08, s * 0.14, 0, -s * 4]);
  mkFeet[outer].push({ t0: tk - 0.52, t1: tk - 0.24, x: x + s * 0.12, z: 0.08, yaw: -s * 14 }, { t0: tk - 0.16, t1: down, x: x + s * 0.17, z: 0.08, yaw: -s * 12, lift: 0.22 });
  mkFeet[inner].push({ t0: tk - 0.28, t1: tk - 0.06, x: x - s * 0.1, z: 0.1, yaw: -s * 12, lift: 0.05 }, { t0: tk, t1: down, x: x - s * 0.15, z: 0.08, yaw: -s * 8, lift: 0.03 });
  mkJumps.push([tk, MH]);
  mkBody.push([tk - 0.2, 0.84, 12, 6], [tk, 1.0, 0, 0, 0, -s * 4], [down, 0.97, 2, 2], [down + 0.22, 0.86, 10, 6], [down + 0.6, 0.9, 8, 5]);
  mkHold.push([tk - 0.5, ...HIGH], [tk - 0.1, s * 0.12, 1.92, 0.28], [rel, s * 0.14, 2.24, 0.26], [rel + 0.6, s * -0.14, 2.0, 0.34], [rel + 0.92, s * -0.12, 1.98, 0.34], [rel + 1.2, ...HIGH]);
  const shoot = grip([-s * 0.15, 0.75, 0.62], [0, 0.65, -0.75]);
  const follow = free([s * 0.18, 2.03, 0.22], [-s * 0.2, -0.4, 0.9], [0, 0.9, 0.4]);
  const late = free([s * 0.18, 1.9, 0.26], [-s * 0.2, -0.4, 0.9], [0, 0.9, 0.4]);
  const wait = free([-s * 0.27, 1.32, 0.34], [s * 0.5, -0.2, 0.8], [-s * 0.1, 0.85, 0.5]);
  const [main, other] = s < 0 ? [mkR, mkL] : [mkL, mkR];
  const [mainHigh, otherHigh] = s < 0 ? [HIGH_R, HIGH_L] : [HIGH_L, HIGH_R];
  main.push([tk - 0.4, mainHigh], [tk - 0.05, shoot], [rel, shoot], [rel + 0.18, follow], [rel + 0.32, follow], [rel + 0.46, late], [rel + 0.88, mainHigh], [rel + 1.1, mainHigh]);
  other.push([tk - 0.1, otherHigh], [rel - 0.05, otherHigh], [rel + 0.2, wait], [rel + 0.5, wait], [rel + 0.88, otherHigh], [rel + 1.1, otherHigh]);
  const hit = bankSpot(MK_RIM, s * 0.16, 3.42);
  mkFree.push({ t0: rel, t1: rel + 0.92, kind: "arc", via: [[rel + 0.3, hit], [rel + 0.6, [0, 3.05, 0.42]]] });
});
export const mikan: Move = fromScene(
  {
    duration: 10.2,
    rim: MK_RIM,
    player: {
      root: mkRoot,
      jumps: mkJumps,
      feet: { L: { ...stance().L, steps: mkFeet.L }, R: { ...stance().R, steps: mkFeet.R } },
      body: mkBody,
      head: [[0, -14, 0], [1.8, -28, 0], [10.2, -28, 0]],
      hands: { R: mkR, L: mkL },
    },
    hold: mkHold,
    free: mkFree,
  },
  {
    slow: [[2.2, 3.9, 0.6], [4.4, 5.9, 0.6]],
    steps: [
      { t: 0, end: 1.9, hold: 1.6, focus: ["arms"], cam: [-122, 4, 8, 1.85, 0.3], tip: "Khuỷu tay luôn cao, bóng không xuống dưới ngực." },
      { t: 1.9, end: 2.75, hold: 2.72, focus: ["armR"], cam: [-122, 3, 8, 1.85, 0.3], tip: "Bật bằng chân trái, gối phải nhấc lên." },
      { t: 2.75, end: 4, hold: 3.7, focus: ["hands"], cam: [-122, 3, 8, 1.85, 0.3], tip: "Đưa tay lên đón ngay khi bóng ra khỏi lưới." },
      { t: 4, end: 10.2, hold: 5, focus: ["armL"], cam: [122, 3, 8, 1.85, 0.3], tip: "Bên trái thì bật chân phải, ném tay trái." },
    ],
  },
);

/* ---------- box out ---------- */
const BO_RIM: [number, number] = [0, 2.7];
const BO_PIVOT: [number, number] = [-0.18, 0.12];
const BO_JUMP = 5.95;
const BH = 0.34;
const boDown = BO_JUMP + airTime(BH);
const boRoot = orbit(BO_PIVOT, "L", 2.5, 3.4, 180, 360, 0.2);
const boEnd = boRoot[boRoot.length - 1];
const LOW_ARM_R = free([-0.68, 1.1, -0.08], [0, -0.1, 1], [-0.85, 0.5, 0.05]);
export const boxOut: Move = fromScene(
  {
    duration: 9,
    rim: BO_RIM,
    player: {
      root: [[0, 0.02, 0.2, 180], [2.4, 0.02, 0.2, 180], ...boRoot, [4.1, -0.12, -0.08, 360], [5.6, -0.12, -0.05, 360], [BO_JUMP, -0.12, 0.08, 360], [boDown, -0.12, 0.35, 360]],
      jumps: [[BO_JUMP, BH]],
      feet: {
        L: { x: BO_PIVOT[0], z: BO_PIVOT[1], yaw: 185, steps: [{ t0: 2.5, t1: 3.35, x: BO_PIVOT[0], z: BO_PIVOT[1], yaw: 370, lift: 0 }, { t0: 3.55, t1: 3.8, x: 0.18, z: 0.06, lift: 0.04 }, { t0: BO_JUMP, t1: boDown, x: 0.12, z: 0.42, yaw: 368 }] },
        R: { x: 0.24, z: 0.12, yaw: 175, steps: [{ t0: 2.5, t1: 2.92, x: -0.18, z: -0.3, yaw: 265 }, { t0: 2.94, t1: 3.4, x: -0.58, z: 0.06, yaw: 352 }, { t0: 3.85, t1: 4.1, x: -0.42, z: 0.04, lift: 0.04 }, { t0: BO_JUMP, t1: boDown, x: -0.36, z: 0.44, yaw: 352 }] },
      },
      body: [[0, 0.82, 18, 14], [2.3, 0.82, 18, 14], [3.4, 0.76, 22, 14], [4.1, 0.7, 30, 12], [5.5, 0.7, 30, 12], [BO_JUMP, 1.0, 0, 0], [BO_JUMP + 0.27, 1.0, -2, -2], [boDown, 0.97, 4, 6], [boDown + 0.26, 0.8, 18, 18], [9, 0.84, 16, 16]],
      head: [[0, -2, 0], [1.9, -4, 0], [3, -10, 20], [3.6, -26, 0], [BO_JUMP, -32, 0], [boDown, -10, 0], [9, -4, 0]],
      hands: {
        R: [[0, free([-0.5, 1.12, 0.3], [0.1, 0.05, 1], [-0.45, 0.85, 0.1])], [2.5, free([-0.5, 1.12, 0.3], [0.1, 0.05, 1], [-0.45, 0.85, 0.1])], [3.6, LOW_ARM_R], [5.6, LOW_ARM_R], [BO_JUMP + 0.12, free([-0.16, 1.95, 0.24], [0.6, 0.1, 0.6], [0, 1, 0.1])], [BO_JUMP + 0.27, HOLD_R], [9, HOLD_R]],
        L: [[0, mirror(free([-0.5, 1.12, 0.3], [0.1, 0.05, 1], [-0.45, 0.85, 0.1]))], [2.5, mirror(free([-0.5, 1.12, 0.3], [0.1, 0.05, 1], [-0.45, 0.85, 0.1]))], [3.6, mirror(LOW_ARM_R)], [5.6, mirror(LOW_ARM_R)], [BO_JUMP + 0.12, free([0.16, 1.95, 0.24], [-0.6, 0.1, 0.6], [0, 1, 0.1])], [BO_JUMP + 0.27, HOLD_L], [9, HOLD_L]],
      },
      elbows: { R: [[0, -0.75, -0.7, -0.25], [boDown, -0.75, -0.7, -0.25], [boDown + 0.4, -1, -0.1, 0]], L: [[0, 0.75, -0.7, -0.25], [boDown, 0.75, -0.7, -0.25], [boDown + 0.4, 1, -0.1, 0]] },
    },
    other: {
      root: [[0, 0.02, -0.78, 0], [2.6, 0.02, -0.78, 0], [3.8, -0.1, -0.68, 0], [5, -0.06, -0.64, 0], [9, -0.1, -0.66, 0]],
      feet: { L: { x: 0.22, z: -0.72, yaw: 8, steps: [{ t0: 3.0, t1: 3.3, x: 0.12, z: -0.62 }] }, R: { x: -0.2, z: -0.72, yaw: -8, steps: [{ t0: 3.3, t1: 3.6, x: -0.32, z: -0.62 }] } },
      body: [[0, 0.88, 10, 10], [2.6, 0.88, 10, 10], [3.8, 0.88, 8, 10], [5, 0.86, 10, 14], [6.2, 0.95, 4, 8], [9, 0.9, 8, 8]],
      head: [[0, -6, 0], [2.4, -24, 0], [6, -24, 0], [9, -8, 0]],
      hands: {
        R: [[0, REST_R], [2.6, REST_R], [3.8, free([-0.42, 1.5, 0.3], [0, 0, 1], [-0.1, 1, 0.1])], [6.6, free([-0.42, 1.6, 0.3], [0, 0, 1], [-0.1, 1, 0.1])], [7.6, REST_R]],
        L: [[0, REST_L], [2.6, REST_L], [3.8, free([0.42, 1.5, 0.3], [0, 0, 1], [0.1, 1, 0.1])], [6.6, free([0.42, 1.6, 0.3], [0, 0, 1], [0.1, 1, 0.1])], [7.6, REST_L]],
      },
    },
    hold: [[0, 0, 2.17, 0.22], [BO_JUMP + 0.27, 0, 2.14, 0.24], [boDown, 0, 1.6, 0.36], [boDown + 0.4, 0, 1.22, 0.32], [9, 0, 1.22, 0.32]],
    free: [
      { t0: -1, t1: 2, kind: "at", p: [-3.4, 40, -3] },
      { t0: 2, t1: BO_JUMP + 0.27, kind: "arc", from: [-3.4, 2.2, -2.2], via: [[3.7, [0.1, 3.34, 2.96]], [4.35, [0.05, 3.2, 2.5]]] },
    ],
  },
  {
    slow: [[2.45, 3.7, 0.65], [5.9, 6.7, 0.5]],
    steps: [
      { t: 0, end: 1.9, hold: 1.6, focus: [], cam: [-74, 8, 5.6, 1, -0.17], tip: "Người màu xám là đội tấn công, bạn đứng giữa người đó và rổ." },
      { t: 1.9, end: 3.9, hold: 3.8, focus: ["body", "legs"], cam: [-122, 7, 9.8, 1.8, 0.33], tip: "Tìm người trước, nhìn bóng sau." },
      { t: 3.9, end: 5.6, hold: 5.4, focus: ["legs", "arms"], cam: [-60, 6, 5.4, 1, -0.08], tip: "Giữ bằng hông và chân, không ôm hay kéo tay." },
      { t: 5.6, end: 9, hold: 8.2, focus: ["hands"], cam: [-120, 4, 8.8, 1.85, 0.38], tip: "Tiếp đất xong khuỷu mở ra, giữ bóng chắc." },
    ],
  },
);
