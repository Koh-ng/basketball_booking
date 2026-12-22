import type { Key, Vec3 } from "@/lib/moves3d/math";
import { fromScene, type Move } from "@/lib/moves3d/move";
import { airTime, apex, BALL_R, BOARD_Z, type HandKey, type Step } from "@/lib/moves3d/scene";
import {
  CHEST, defender, drib, free, grip, HOLD_L, HOLD_R, join, jumpShot, land, layupFinish, mirror, orbit, REST_L, REST_R, stance, UP_L, UP_R,
} from "./parts";

type HandKeys = [number, HandKey][];

/** Người kèm đứng sát lưng, hai tay co lại chứ không dang ngang. */
const CLOSE_R = free([-0.3, 1.3, 0.24], [0.15, -0.1, 1], [-0.1, 1, 0.1]);
const CLOSE_L = mirror(CLOSE_R);

/* ---------- fadeaway ---------- */
const FADE_RIM: [number, number] = [-0.12, 3.3];
const FADE_PIVOT: [number, number] = [0.16, 0.08];
const FADE_TK = 4.92;
const FADE_H = 0.36;
const fade = jumpShot(4.2, FADE_TK, FADE_H, 5.35, { back: 15, from: [-0.04, 1.25, 0.34], chest: 4 });
const fadeLand = land(FADE_TK, FADE_H, 0, -0.62, 360);
export const fadeaway: Move = fromScene(
  {
    duration: 8.8,
    rim: FADE_RIM,
    player: {
      root: [[0, 0.32, 0.16, 180], [2.5, 0.32, 0.16, 180], ...orbit(FADE_PIVOT, "L", 2.6, 3.6, 180, 360), [FADE_TK, 0, 0, 360], [fade.down, 0, -0.62, 360], [8.8, 0, -0.62, 360]],
      jumps: [[FADE_TK, FADE_H]],
      feet: {
        L: { x: FADE_PIVOT[0], z: FADE_PIVOT[1], yaw: 186, steps: [{ t0: 2.6, t1: 3.6, x: FADE_PIVOT[0], z: FADE_PIVOT[1], yaw: 366, lift: 0 }, fadeLand.L] },
        R: { x: 0.48, z: 0.08, yaw: 174, steps: [{ t0: 2.6, t1: 3.08, x: 0.2, z: -0.27, yaw: 265 }, { t0: 3.1, t1: 3.6, x: -0.16, z: 0.08, yaw: 354 }, fadeLand.R] },
      },
      body: join<Key>([[0, 0.93, 8, 10], [0.8, 0.84, 18, 18], [2.3, 0.84, 18, 18], [2.75, 0.85, 17, 16, 12], [3.7, 0.86, 14, 13]], fade.body),
      head: join<Key>([[0, 0, 0], [1, 0, 28], [1.8, 0, 28], [2.3, -2, 20], [2.8, -4, 45], [3.6, -10, 4]], fade.head),
      hands: {
        R: join<[number, HandKey]>([[0, HOLD_R]], fade.R),
        L: join<[number, HandKey]>([[0, HOLD_L]], fade.L),
      },
      elbows: { R: fade.elbowR, L: fade.elbowL },
    },
    other: defender(0.26, 0.98, 180, {
      root: [[0, 0.26, 0.98, 180], [3, 0.26, 0.98, 180], [3.9, 0.06, 1.08, 180], [8.8, 0.06, 1.08, 180]],
      jumps: [[FADE_TK + 0.16, 0.16]],
      feet: {
        L: { x: 0.04, z: 0.9, yaw: 188, steps: [{ t0: 2.9, t1: 3.3, x: -0.14, z: 1.0 }, { t0: FADE_TK + 0.16, t1: FADE_TK + 0.16 + airTime(0.16), x: -0.14, z: 1.0, lift: 0.02 }] },
        R: { x: 0.48, z: 0.9, yaw: 172, steps: [{ t0: 3.35, t1: 3.75, x: 0.28, z: 1.0 }, { t0: FADE_TK + 0.16, t1: FADE_TK + 0.16 + airTime(0.16), x: 0.28, z: 1.0, lift: 0.02 }] },
      },
      body: [[0, 0.84, 14, 10], [4.6, 0.82, 14, 10], [FADE_TK + 0.16, 0.99, 2, 2], [5.6, 0.97, 4, 4], [6, 0.86, 12, 8], [8.8, 0.9, 8, 8]],
      head: [[0, -2, 0], [4.7, -6, 0], [5.2, -16, 0], [8.8, -4, 0]],
      hands: {
        L: [[0, CLOSE_L], [6, CLOSE_L], [6.8, REST_L]],
        R: [[0, CLOSE_R], [4.7, CLOSE_R], [5.1, UP_R], [5.7, UP_R], [6.6, REST_R]],
      },
    }),
    hold: join<Key>([[0, 0.02, 1.13, 0.33], [2.3, 0.02, 1.13, 0.33], [3, -0.02, 1.18, 0.33]], fade.hold),
    free: [fade.free],
  },
  {
    slow: [[4.8, 5.75, 0.4]],
    steps: [
      { t: 0, end: 2.3, hold: 1.5, focus: ["hands"], cam: [-140, 7, 5.4, 1.0, 0.08], tip: "Người màu xám kèm sau lưng, bóng luôn để phía trước bụng." },
      { t: 2.3, end: 4.35, hold: 4.1, focus: ["legL"], cam: [-118, 8, 5.4, 1.0, 0.06], tip: "Mũi chân trái xoay tại chỗ, không trượt đi." },
      { t: 4.35, end: 6.3, hold: 5.25, focus: ["body"], cam: [-110, 3, 10.8, 1.95, 0.49], tip: "Vai vẫn hướng về rổ, đừng xoay người trên không." },
      { t: 6.3, end: 8.8, hold: 8, focus: ["feet", "legs"], cam: [-106, 5, 10.6, 1.85, 0.49], tip: "Mất thăng bằng khi tiếp đất là do ngả người quá nhiều." },
    ],
  },
);

/* ---------- hook shot ---------- */
const HOOK_RIM: [number, number] = [-0.62, 1.95];
const HOOK_TK = 4.7;
const HOOK_H = 0.3;
const hookRel = apex(HOOK_TK, HOOK_H);
const hookDown = HOOK_TK + airTime(HOOK_H);
const hookLand = stance(-0.62, 0.0, 0.17, 290);
const hookEnd = stance(-0.62, 0.0, 0.18, 345);
const SHIELD_L = free([0.2, 1.42, 0.3], [0.75, -0.1, 0.5], [-0.15, 1, 0.15]);
const HOOK_UP: Vec3 = [-0.1, 2.2, 0.06];
export const hookShot: Move = fromScene(
  {
    duration: 8.6,
    rim: HOOK_RIM,
    player: {
      root: [[0, 0, 0, 180], [2.7, 0, 0, 180], [3.7, -0.36, 0, 262], [4.2, -0.44, 0, 270], [HOOK_TK, -0.56, 0, 272], [hookDown, -0.62, 0, 285], [6.1, -0.62, 0, 285], [7, -0.62, 0, 345], [8.6, -0.62, 0, 345]],
      jumps: [[HOOK_TK, HOOK_H]],
      feet: {
        L: { x: -0.18, z: -0.08, yaw: 186, steps: [{ t0: 2.75, t1: 3.45, x: -0.62, z: 0.04, yaw: 276, lift: 0.09 }, { t0: HOOK_TK, t1: hookDown, ...hookLand.L, lift: 0.03 }, { t0: 6.1, t1: 6.5, ...hookEnd.L, lift: 0.05 }] },
        R: { x: 0.18, z: -0.08, yaw: 174, steps: [{ t0: 3.5, t1: 4.2, x: -0.32, z: -0.2, yaw: 262, lift: 0.05 }, { t0: HOOK_TK - 0.32, t1: hookDown, ...hookLand.R, lift: 0.42 }, { t0: 6.5, t1: 6.95, ...hookEnd.R, lift: 0.05 }] },
      },
      body: [
        [0, 0.92, 8, 10], [0.8, 0.82, 18, 18], [2.6, 0.82, 18, 18], [3.6, 0.82, 14, 13, 4], [4.35, 0.8, 14, 12],
        [HOOK_TK, 1.0, 0, 0, -4, -4], [hookRel, 1.0, -2, -2, 0, -9], [hookDown, 0.97, 2, 2, 4, -5], [hookDown + 0.26, 0.82, 14, 10, 4], [6, 0.9, 8, 6], [7, 0.86, 13, 12], [8.6, 0.86, 13, 12],
      ],
      head: [[0, 0, 0], [1, 0, -28], [1.8, 0, -28], [2.5, 0, 25], [3.4, -8, 55], [4.4, -14, 66], [hookRel, -20, 66], [6, -16, 62], [7, -14, 6], [8.6, -10, 6]],
      hands: {
        R: [
          [0, HOLD_R], [3.7, HOLD_R], [4.35, grip([0.55, 0.8, 0.15], [-0.55, 0.2, 0.8])], [HOOK_TK + 0.02, grip([0.25, 0.97, 0.05], [-0.95, 0.25, 0.15])],
          [hookRel, grip([0.72, 0.7, 0], [-0.7, 0.72, 0])], [hookRel + 0.16, free([0.02, 1.96, 0.05], [0.75, -0.65, 0], [0.65, 0.75, 0])],
          [hookDown + 0.25, free([0.0, 1.86, 0.08], [0.75, -0.65, 0], [0.65, 0.75, 0])], [6, free([-0.04, 1.84, 0.12], [0.75, -0.6, 0.1], [0.6, 0.75, 0.1])], [7, free([-0.28, 1.45, 0.34], [0.3, 0.1, 0.9], [0, 1, 0.1])],
        ],
        L: [[0, HOLD_L], [4.15, HOLD_L], [4.5, SHIELD_L], [hookDown + 0.2, SHIELD_L], [6, free([0.3, 1.25, 0.3], [0.4, -0.2, 0.7], [0, 0.9, 0.3])], [7, free([0.28, 1.45, 0.34], [-0.3, 0.1, 0.9], [0, 1, 0.1])]],
      },
      elbows: {
        R: [[0, -0.75, -0.7, -0.2], [4.2, -0.75, -0.7, -0.2], [HOOK_TK, -0.5, -0.6, -0.6], [hookRel, -0.7, 0.1, -0.7], [6, -0.7, 0.1, -0.7], [7, -0.75, -0.7, -0.2]],
        L: [[0, 0.75, -0.7, -0.2], [4.2, 0.75, -0.7, -0.2], [4.5, 0.5, -0.9, 0.2], [6, 0.5, -0.9, 0.2], [7, 0.75, -0.7, -0.2]],
      },
    },
    other: defender(0, 0.84, 180, {
      root: [[0, 0, 0.84, 180], [3, 0, 0.84, 180], [4.1, -0.38, 0.96, 180], [6, -0.38, 0.96, 180], [7, 0.06, 1.12, 200], [8.6, 0.06, 1.12, 200]],
      feet: {
        L: { x: -0.22, z: 0.76, yaw: 188, steps: [{ t0: 3.0, t1: 3.45, x: -0.62, z: 0.88 }, { t0: 6.5, t1: 6.95, x: -0.18, z: 1.12, yaw: 206 }] },
        R: { x: 0.22, z: 0.76, yaw: 172, steps: [{ t0: 3.5, t1: 3.95, x: -0.16, z: 0.88 }, { t0: 6.05, t1: 6.5, x: 0.26, z: 0.98, yaw: 194 }] },
      },
      body: [[0, 0.84, 12, 8], [4.3, 0.84, 12, 6], [4.9, 0.97, 2, 0], [5.4, 0.96, 3, 1], [6.2, 0.88, 9, 7], [8.6, 0.88, 9, 7]],
      head: [[0, -2, 0], [4.4, -6, 0], [4.9, -22, 0], [6, -10, 0], [8.6, -4, 0]],
      hands: {
        R: [[0, CLOSE_R], [4.4, CLOSE_R], [4.9, UP_R], [5.4, UP_R], [6.3, REST_R]],
        L: [[0, CLOSE_L], [6, CLOSE_L], [6.8, REST_L]],
      },
    }),
    hold: [
      [0, 0.02, 1.12, 0.34], [2.7, 0.02, 1.12, 0.34], [3.7, -0.1, 1.14, 0.35], [4.15, -0.22, 1.18, 0.32],
      [HOOK_TK - 0.14, -0.52, 1.52, 0.2], [HOOK_TK + 0.06, -0.44, 1.92, 0.12], [hookRel, ...HOOK_UP],
    ],
    free: [{ t0: hookRel, kind: "shot", vy: 4.6 }],
  },
  {
    slow: [[4.3, 5.35, 0.4]],
    steps: [
      { t: 0, end: 2.5, hold: 1.7, focus: ["hands"], cam: [-142, 7, 5.4, 1.0, 0.1], tip: "Liếc qua vai để biết người kèm đứng ở đâu." },
      { t: 2.5, end: 4.25, hold: 4.1, focus: ["legL"], cam: [-128, 8, 5.6, 1.0, 0.1], tip: "Bóng nằm ở phía xa rổ, thân người chắn ở giữa." },
      { t: 4.25, end: 6, hold: 4.98, focus: ["armR"], cam: [-126, 3, 7.4, 1.8, 0.35], tip: "Tay phải đi một vòng cung lên cao, tay trái co lại giữ khoảng cách." },
      { t: 6, end: 8.6, hold: 7.9, focus: ["legs"], cam: [-124, 5, 7.8, 1.65, 0.35], tip: "Bóng chưa vào thì bạn đang đứng đúng chỗ để bắt lại." },
    ],
  },
);

/* ---------- drop step ---------- */
const DROP_RIM: [number, number] = [-0.16, 2.05];
const DROP_TK = 5.7;
const DROP_H = 0.32;
const DROP_FROM: Vec3 = [-0.04, 1.2, 0.33];
const drop = layupFinish(5, DROP_TK, DROP_H, DROP_FROM);
const dropSet = stance(-0.5, 0.86, 0.17, 350);
const dropLand = land(DROP_TK, DROP_H, -0.44, 1.04, 352, 0.17);
const hop = (t0: number, t1: number, f: { x: number; z: number; yaw: number }): Step => ({ t0, t1, ...f, lift: 0.06 });
const dropBank: Vec3 = [DROP_RIM[0] - 0.15, 3.48, DROP_RIM[1] + BOARD_Z - BALL_R];
export const dropStep: Move = fromScene(
  {
    duration: 8.8,
    rim: DROP_RIM,
    player: {
      root: [[0, 0, 0, 180], [2.7, 0, 0, 180], [3.5, -0.2, 0.26, 262], [4.25, -0.3, 0.42, 278], [4.75, -0.5, 0.84, 345], [DROP_TK, -0.5, 0.88, 350], [drop.down, -0.44, 1.04, 352], [8.8, -0.44, 1.04, 352]],
      jumps: [[DROP_TK, DROP_H]],
      feet: {
        L: { x: -0.2, z: -0.08, yaw: 186, steps: [{ t0: 2.7, t1: 3.4, x: -0.5, z: 0.66, yaw: 290, lift: 0.08 }, hop(4.5, 4.78, dropSet.L), dropLand.L] },
        R: { x: 0.2, z: -0.08, yaw: 174, steps: [{ t0: 2.75, t1: 3.4, x: 0.2, z: -0.08, yaw: 250, lift: 0 }, hop(4.2, 4.66, dropSet.R), dropLand.R] },
      },
      body: join<Key>([[0, 0.92, 8, 10], [0.8, 0.8, 20, 18], [2.6, 0.8, 20, 18], [3.5, 0.72, 20, 20], [4.25, 0.72, 22, 22], [4.75, 0.8, 18, 16]], [[5, 0.8, 18, 14], ...drop.body.slice(1)]),
      head: join<Key>([[0, 0, 0], [0.9, 0, 30], [1.5, 0, 30], [2, 0, -28], [2.5, 0, 25], [3.4, -4, 60], [4.2, -8, 50], [4.8, -18, 6]], drop.head),
      hands: {
        R: join<[number, HandKey]>([[0, HOLD_R], [3.35, HOLD_R], [3.65, drib(-0.1, 0.8, 0.42)], [4.25, drib(-0.1, 0.8, 0.42)], [4.55, HOLD_R]], drop.R),
        L: join<[number, HandKey]>([[0, HOLD_L], [3.35, HOLD_L], [3.65, drib(0.1, 0.8, 0.42)], [4.25, drib(0.1, 0.8, 0.42)], [4.55, HOLD_L]], drop.L),
      } satisfies Record<"L" | "R", HandKeys>,
    },
    other: defender(0.34, 0.72, 180, {
      root: [[0, 0.34, 0.74, 182], [3, 0.34, 0.74, 182], [4.4, 0.44, 0.84, 215], [DROP_TK, 0.42, 0.88, 228], [6.7, 0.42, 0.88, 230], [7.5, 0.66, 0.92, 240], [8.8, 0.66, 0.92, 240]],
      feet: {
        L: { x: 0.12, z: 0.68, yaw: 186, steps: [{ t0: 3.9, t1: 4.35, x: 0.18, z: 0.92, yaw: 225 }, { t0: 7.1, t1: 7.5, x: 0.48, z: 1.08, yaw: 244 }] },
        R: { x: 0.56, z: 0.68, yaw: 174, steps: [{ t0: 3.4, t1: 3.85, x: 0.5, z: 0.6, yaw: 212 }, { t0: 6.7, t1: 7.1, x: 0.72, z: 0.64, yaw: 232 }] },
      },
      body: [[0, 0.84, 12, 8], [4, 0.84, 12, 6], [5.6, 0.86, 10, 4], [6, 0.96, 3, 0], [6.8, 0.9, 7, 5], [8.8, 0.9, 7, 5]],
      head: [[0, -2, 0], [5.4, -6, 0], [6, -22, 0], [7.4, -4, 0]],
      hands: {
        R: [[0, CLOSE_R], [5.5, CLOSE_R], [7, CLOSE_R], [7.6, REST_R]],
        L: [[0, CLOSE_L], [5.6, CLOSE_L], [6.05, UP_L], [6.5, UP_L], [7.3, REST_L]],
      },
    }),
    hold: join<Key>([[0, ...CHEST], [0.8, 0, 1.1, 0.34], [3.25, 0, 1.1, 0.34], [3.65, 0, 0.8, 0.42], [4.25, 0, 0.8, 0.42], [4.6, -0.02, 1.15, 0.34]], drop.hold),
    free: [
      { t0: 3.68, t1: 4.22, kind: "drib" },
      { t0: drop.release, kind: "shot", vy: 0, bank: [0.32, dropBank] },
    ],
  },
  {
    slow: [[2.7, 3.5, 0.6], [5.6, 6.3, 0.45]],
    steps: [
      { t: 0, end: 2.4, hold: 1.4, focus: ["body"], cam: [-106, 11, 5.4, 0.98, 0.14], tip: "Ở đây người kèm lệch về bên phải, nên bên trái đang trống." },
      { t: 2.4, end: 3.6, hold: 3.5, focus: ["legL"], cam: [-94, 10, 5.4, 0.9, 0.12], tip: "Chân phải làm trụ, đứng yên cho tới khi đập bóng." },
      { t: 3.6, end: 5.1, hold: 5, focus: ["hands", "feet"], cam: [-94, 8, 5.6, 0.95, 0.12], tip: "Đập thấp và mạnh, thân người chắn giữa bóng và người kèm." },
      { t: 5.1, end: 8.8, hold: 5.98, focus: ["armR"], cam: [-118, 3, 7.4, 1.8, 0.35], tip: "Dồn lực cả hai chân, nhắm góc trên của ô vuông." },
    ],
  },
);
