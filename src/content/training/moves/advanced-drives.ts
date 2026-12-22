import type { Key, Vec3 } from "@/lib/moves3d/math";
import { fromScene, type Move } from "@/lib/moves3d/move";
import { airTime, apex, BALL_R, BOARD_Z, type HandKey } from "@/lib/moves3d/scene";
import {
  bounces, defender, DEF_L, DEF_R, drib, free, gait, grip, GUARD_L, HOLD_L, HOLD_R, join, layupFinish, orbit, REST_L, REST_R, stance, UP_L, UP_R,
} from "./parts";

type HandKeys = [number, HandKey][];

const DRIB: Vec3 = [-0.4, 0.86, 0.34];

/* ---------- floater ---------- */
const FL_RIM: [number, number] = [0, 3];
const FL_H = 0.3;
const FL_T = 1.4; // bắt đầu chạy
const FL_S = 0.36;
const FL_TK = FL_T + FL_S * 6 + 0.28;
const FL_DOWN = FL_TK + airTime(FL_H);
const FL_REL = apex(FL_TK, FL_H) - 0.02;
const flRoot: Key[] = [
  [0, 0, -3.6, 0], [FL_T, 0, -3.6, 0], [FL_T + 0.5, 0, -3.1, 0], [FL_T + 1.8, 0, -1.05, 0], [FL_TK, 0, -0.42, 0], [FL_DOWN, 0, -0.02, 0], [FL_DOWN + 0.5, 0, 0.04, 0],
];
const flWalk = gait(flRoot, FL_T, FL_T + FL_S * 6, FL_S, "R");
const flJump = FL_TK + 0.16;
const flGather = FL_T + FL_S * 4;
export const floater: Move = fromScene(
  {
    duration: 7.8,
    rim: FL_RIM,
    player: {
      root: flRoot,
      jumps: [[FL_TK, FL_H]],
      feet: {
        L: { ...stance(0, -3.6).L, steps: [...flWalk.L, { t0: FL_TK, t1: FL_DOWN, x: 0.17, z: 0.08, yaw: 6, lift: 0.05 }] },
        R: { ...stance(0, -3.6).R, steps: [...flWalk.R, { t0: FL_TK - 0.26, t1: FL_DOWN + 0.02, x: -0.17, z: 0.12, yaw: -6, lift: 0.34 }] },
      },
      body: [
        [0, 0.84, 14, 14], [FL_T, 0.84, 14, 14], [FL_T + 0.6, 0.86, 16, 16], [flGather, 0.86, 14, 14], [FL_TK - 0.16, 0.82, 10, 8],
        [FL_TK, 1, 0, 0, 8], [FL_REL, 1, -2, -2, 12, 3], [FL_DOWN, 0.98, 3, 2, 6], [FL_DOWN + 0.26, 0.82, 14, 10], [FL_DOWN + 1.2, 0.94, 5, 4],
      ],
      head: [[0, -4, 0], [flGather, -10, 0], [FL_TK, -18, 0], [FL_REL + 0.5, -24, 0], [FL_DOWN + 1.2, -14, 0]],
      hands: {
        R: [
          [0, drib(...DRIB)], [flGather - 0.12, drib(...DRIB)], [flGather + 0.1, HOLD_R], [FL_TK - 0.2, HOLD_R],
          [FL_TK, grip([0.05, 0.85, 0.5], [-0.1, 0.45, -0.85])], [FL_REL, grip([0, 0.72, 0.69], [0, 0.69, -0.72])],
          [FL_REL + 0.16, free([-0.14, 2.06, 0.36], [0, 0.45, 0.89], [0, 0.89, -0.45])], [FL_DOWN - 0.05, free([-0.14, 2.02, 0.36], [0, 0.45, 0.89], [0, 0.89, -0.45])], [FL_DOWN + 0.26, free([-0.14, 1.78, 0.4], [0, 0.45, 0.89], [0, 0.89, -0.45])], [FL_DOWN + 1.2, REST_R],
        ],
        L: [
          [0, GUARD_L], [flGather - 0.2, GUARD_L], [flGather + 0.1, HOLD_L], [FL_TK, HOLD_L], [FL_TK + 0.16, free([0.26, 1.5, 0.36], [-0.3, 0, 0.9], [-0.3, 0.9, 0.1])],
          [FL_DOWN, free([0.3, 1.35, 0.36], [-0.3, -0.3, 0.9], [-0.2, 0.8, 0.4])], [FL_DOWN + 0.9, REST_L],
        ],
      },
      elbows: { R: [[0, -0.75, -0.7, -0.2], [FL_TK - 0.1, -0.75, -0.7, -0.2], [FL_TK + 0.05, -0.2, -1, 0.3], [FL_DOWN + 0.4, -0.3, -0.8, 0.5], [FL_DOWN + 1.2, -0.6, -0.4, -0.8]] },
    },
    other: defender(0, 1.45, 180, {
      root: [[0, 0, 1.45, 180], [FL_T + 1, 0, 1.45, 180], [FL_TK, 0, 1.15, 180]],
      jumps: [[flJump, 0.26]],
      feet: {
        L: { x: -0.25, z: 1.37, yaw: 190, steps: [{ t0: FL_T + 1, t1: FL_T + 1.35, x: -0.22, z: 1.08 }, { t0: flJump, t1: flJump + airTime(0.26), x: -0.22, z: 1.06, lift: 0.04 }] },
        R: { x: 0.25, z: 1.37, yaw: 170, steps: [{ t0: FL_T + 1.4, t1: FL_T + 1.75, x: 0.22, z: 1.08 }, { t0: flJump, t1: flJump + airTime(0.26), x: 0.22, z: 1.06, lift: 0.04 }] },
      },
      body: [[0, 0.8, 20, 14], [FL_T + 1.6, 0.8, 18, 12], [flJump, 0.98, 2, 0], [flJump + 0.46, 0.96, 2, 2], [flJump + 0.75, 0.84, 14, 10], [flJump + 1.6, 0.92, 8, 8]],
      head: [[0, -4, 0], [flJump, -18, 0], [flJump + 0.7, -26, 0], [flJump + 1.6, -10, 0]],
      hands: {
        L: [[0, DEF_L], [flJump - 0.15, DEF_L], [flJump + 0.12, UP_L], [flJump + 0.6, UP_L], [flJump + 1.5, REST_L]],
        R: [[0, DEF_R], [flJump - 0.15, DEF_R], [flJump + 0.12, UP_R], [flJump + 0.6, UP_R], [flJump + 1.5, REST_R]],
      },
    }),
    hold: [[0, ...DRIB], [flGather - 0.1, ...DRIB], [flGather + 0.12, -0.06, 1.12, 0.36], [FL_TK - 0.2, -0.06, 1.2, 0.34], [FL_TK, -0.12, 1.72, 0.3], [FL_REL, -0.13, 2.2, 0.4]],
    free: [...bounces(0, 6, (flGather - 0.1) / 6), { t0: FL_REL, kind: "shot", vy: 6.2 }],
  },
  {
    slow: [[FL_TK - 0.75, FL_TK + 0.7, 0.45]],
    steps: [
      { t: 0, end: flGather - 0.1, hold: flGather - 0.15, focus: [], cam: [-146, 10, 9.6, 1.1, 0.3], tip: "Dùng khi có người cao đứng chờ ngay dưới rổ." },
      { t: flGather - 0.1, end: FL_TK + 0.06, hold: FL_TK + 0.02, focus: ["legL"], cam: [-104, 5, 6.4, 1.15, 0.22], tip: "Bật sớm, khi còn cách người kèm hơn một sải tay." },
      { t: FL_TK + 0.06, end: FL_REL + 0.5, hold: FL_REL + 0.16, focus: ["armR"], cam: [-94, 2, 7.2, 1.75, 0.24], tip: "Cổ tay giữ yên, đẩy bóng nhẹ bằng cả cánh tay." },
      { t: FL_REL + 0.5, end: 7.8, hold: FL_REL + 1.5, focus: ["armR"], cam: [-94, 2, 11.6, 2.25, 0.46], tip: "Bóng càng cao, tay người kèm càng khó chạm." },
    ],
  },
);

/* ---------- euro step ---------- */
const ES_H = 0.4;
const ES_T = 1.2;
const ES_S = 0.38;
const ES_R = ES_T + ES_S * 5; // chân phải đặt xuống
const ES_L = ES_R + 0.62; // chân trái đặt xuống
const ES_TK = ES_L + 0.34;
const ES_DOWN = ES_TK + airTime(ES_H);
const ES_RIM: [number, number] = [1.12, 2.3];
const esRoot: Key[] = [
  [0, 0.05, -3.3, 0], [ES_T, 0.05, -3.3, 0], [ES_T + 0.5, 0.05, -2.8, 0], [ES_R - 0.4, 0, -1.4, -8], [ES_R, -0.28, -0.82, -14], [ES_R + 0.3, -0.24, -0.56, 6],
  [ES_L, 0.36, 0.02, 24], [ES_TK, 0.64, 0.5, 18], [ES_DOWN, 0.8, 1.22, 14], [ES_DOWN + 0.6, 0.82, 1.28, 14],
];
const esWalk = gait(esRoot, ES_T, ES_T + ES_S * 4, ES_S, "R");
const esFin = layupFinish(ES_L, ES_TK, ES_H, [0.16, 1.3, 0.32]);
export const euroStep: Move = fromScene(
  {
    duration: 7.8,
    rim: ES_RIM,
    player: {
      root: esRoot,
      jumps: [[ES_TK, ES_H]],
      feet: {
        L: { ...stance(0.05, -3.3).L, steps: [...esWalk.L, { t0: ES_R + 0.04, t1: ES_L, x: 0.64, z: 0.34, yaw: 22, lift: 0.16 }, { t0: ES_TK, t1: ES_DOWN, x: 0.95, z: 1.2, yaw: 16, lift: 0.05 }] },
        R: { ...stance(0.05, -3.3).R, steps: [...esWalk.R, { t0: ES_R - ES_S, t1: ES_R, x: -0.56, z: -0.62, yaw: -22, lift: 0.12 }, { t0: ES_R + 0.33, t1: ES_DOWN + 0.02, x: 0.62, z: 1.34, yaw: 10, lift: 0.36 }] },
      },
      body: join<Key>([[0, 0.84, 14, 14], [ES_T + 0.6, 0.86, 16, 16], [ES_R - 0.4, 0.84, 14, 14], [ES_R, 0.78, 14, 14, -8, -10], [ES_R + 0.3, 0.8, 14, 14, 6, 4]], esFin.body),
      head: join<Key>([[0, -4, 0], [ES_R, -6, -6], [ES_R + 0.3, -8, 8]], esFin.head),
      hands: {
        R: join<[number, HandKey]>([[0, drib(...DRIB)], [ES_R - 0.42, drib(...DRIB)], [ES_R - 0.18, HOLD_R]], esFin.R),
        L: join<[number, HandKey]>([[0, GUARD_L], [ES_R - 0.45, GUARD_L], [ES_R - 0.18, HOLD_L]], esFin.L),
      },
    },
    other: defender(0.05, 0.85, 180, {
      root: [[0, 0.05, 0.85, 180], [ES_R - 0.25, 0.05, 0.85, 180], [ES_R + 0.3, -0.52, 0.78, 178], [ES_TK, -0.56, 0.8, 172], [ES_TK + 0.8, -0.5, 0.85, 120]],
      feet: {
        L: { x: -0.2, z: 0.77, yaw: 190, steps: [{ t0: ES_R - 0.22, t1: ES_R + 0.04, x: -0.82, z: 0.7 }, { t0: ES_TK + 0.42, t1: ES_TK + 0.75, x: -0.62, z: 0.66, yaw: 130 }] },
        R: { x: 0.3, z: 0.77, yaw: 170, steps: [{ t0: ES_R + 0.06, t1: ES_R + 0.32, x: -0.28, z: 0.72 }, { t0: ES_TK + 0.1, t1: ES_TK + 0.42, x: -0.38, z: 1.05, yaw: 115 }] },
      },
      body: [[0, 0.8, 20, 14], [ES_R - 0.3, 0.8, 20, 14], [ES_R + 0.3, 0.74, 22, 16, 0, 6], [ES_L, 0.76, 20, 16, 0, 6], [ES_TK + 0.8, 0.88, 10, 8]],
      head: [[0, -4, 0], [ES_R + 0.3, -4, 0], [ES_L, -6, 34], [ES_TK + 0.8, -22, 10]],
      hands: { L: [[0, DEF_L], [ES_TK, DEF_L], [ES_TK + 0.9, REST_L]], R: [[0, DEF_R], [ES_TK, DEF_R], [ES_TK + 0.9, REST_R]] },
    }),
    hold: join<Key>([[0, ...DRIB], [ES_R - 0.4, ...DRIB], [ES_R - 0.16, -0.16, 1.1, 0.34], [ES_R + 0.05, -0.26, 1.12, 0.32], [ES_R + 0.34, 0.02, 1.36, 0.36]], esFin.hold),
    free: [
      ...bounces(0, 5, (ES_R - 0.4) / 5),
      { t0: esFin.release, kind: "shot", vy: 0, bank: [0.34, [ES_RIM[0] - 0.17, 3.5, ES_RIM[1] + BOARD_Z - BALL_R]] },
    ],
  },
  {
    slow: [[ES_R - 0.35, ES_TK + 0.7, 0.4]],
    steps: [
      { t: 0, end: ES_R - 0.4, hold: ES_R - 0.45, focus: [], cam: [152, 12, 9, 1.1, 0.24], tip: "Chạy thẳng vào người kèm để họ phải đứng lại." },
      { t: ES_R - 0.4, end: ES_R + 0.12, hold: ES_R + 0.08, focus: ["legR"], cam: [160, 13, 6, 0.95, 0.16], tip: "Bước dài sang phải, vai và bóng cùng đi theo." },
      { t: ES_R + 0.12, end: ES_L + 0.14, hold: ES_L + 0.1, focus: ["legL"], cam: [158, 13, 5.8, 0.95, 0.16], tip: "Ôm bóng chắc, đưa bóng qua cao để không bị gạt." },
      { t: ES_L + 0.14, end: 7.8, hold: ES_TK + 0.6, focus: ["armR"], cam: [146, 5, 8.8, 1.8, 0.45], tip: "Gom bóng xong chỉ có hai bước, bước thứ hai là bật." },
    ],
  },
);

/* ---------- up and under ---------- */
const UU_RIM: [number, number] = [0.05, 2.35];
const UU_F = 3.5; // giơ bóng giả ném
const UU_S = 4.6; // bước qua
const UU_TK = UU_S + 0.92;
const UU_H = 0.3;
const UU_DOWN = UU_TK + airTime(UU_H);
const UU_J = UU_F + 0.3;
const uuTurn = orbit([0, 0], "L", 1.4, 2.4, 180, 360);
const uuFin = layupFinish(UU_S + 0.55, UU_TK, UU_H, [-0.2, 1.12, 0.32]);
const FAKE_R = grip([0.4, 0.75, 0.45], [-0.15, 0.6, -0.6]);
const uuR: HandKeys = [[0, HOLD_R], [UU_F, HOLD_R], [UU_F + 0.3, FAKE_R], [UU_F + 0.65, FAKE_R], [UU_S, HOLD_R]];
const uuL: HandKeys = [[0, HOLD_L], [UU_S, HOLD_L]];
export const upAndUnder: Move = fromScene(
  {
    duration: 8.6,
    rim: UU_RIM,
    player: {
      root: [
        [0, 0.16, 0.08, 180], ...uuTurn, [UU_S, -0.16, -0.08, 360], [UU_S + 0.42, -0.26, 0.18, 360], [UU_S + 0.72, -0.38, 0.44, 364], [UU_TK, -0.44, 0.62, 370],
        [UU_DOWN, -0.28, 1.2, 372], [UU_DOWN + 0.6, -0.27, 1.24, 372],
      ],
      jumps: [[UU_TK, UU_H]],
      feet: {
        L: { x: 0, z: 0, yaw: 184, steps: [{ t0: 1.4, t1: 2.4, x: 0, z: 0, yaw: 364, lift: 0 }, { t0: UU_S + 0.74, t1: UU_DOWN, x: -0.12, z: 1.26, yaw: 372, lift: 0.3 }] },
        R: {
          x: 0.34, z: 0, yaw: 176,
          steps: [{ t0: 1.42, t1: 1.88, x: -0.06, z: -0.38, yaw: 266 }, { t0: 1.9, t1: 2.36, x: -0.34, z: 0.02, yaw: 354 }, { t0: UU_S, t1: UU_S + 0.42, x: -0.52, z: 0.62, yaw: 362, lift: 0.1 }, { t0: UU_TK, t1: UU_DOWN, x: -0.44, z: 1.2, yaw: 368, lift: 0.05 }],
        },
      },
      body: join<Key>(
        [[0, 0.82, 16, 14], [1.4, 0.8, 18, 14], [2.4, 0.8, 18, 14], [UU_F, 0.8, 18, 14], [UU_F + 0.32, 0.92, 6, 2, 6], [UU_F + 0.65, 0.92, 6, 2, 6], [UU_S, 0.8, 18, 20], [UU_S + 0.42, 0.74, 24, 26, 0, 4]],
        uuFin.body,
      ),
      head: join<Key>([[0, -2, 0], [2.4, -10, 0], [UU_F, -10, 0], [UU_F + 0.3, -20, 0], [UU_F + 0.65, -20, 0], [UU_S, -8, 0]], uuFin.head),
      hands: { R: join<[number, HandKey]>(uuR, uuFin.R), L: join<[number, HandKey]>(uuL, uuFin.L) },
    },
    other: defender(0.08, 0.86, 180, {
      root: [[0, 0.1, 0.86, 180], [UU_J, 0.1, 0.86, 180], [UU_J + 0.5, 0.36, 0.8, 180], [UU_TK, 0.4, 0.82, 176], [UU_TK + 0.8, 0.52, 0.84, 240]],
      jumps: [[UU_J, 0.32]],
      feet: {
        L: { x: -0.12, z: 0.8, yaw: 190, steps: [{ t0: UU_J, t1: UU_J + airTime(0.32), x: 0.18, z: 0.76, lift: 0.04 }, { t0: UU_TK + 0.1, t1: UU_TK + 0.45, x: 0.34, z: 1.02, yaw: 225 }] },
        R: { x: 0.32, z: 0.8, yaw: 172, steps: [{ t0: UU_J, t1: UU_J + airTime(0.32), x: 0.58, z: 0.76, lift: 0.04 }, { t0: UU_TK + 0.45, t1: UU_TK + 0.8, x: 0.6, z: 0.62, yaw: 235 }] },
      },
      body: [[0, 0.86, 12, 10], [2.4, 0.82, 16, 12], [UU_J - 0.14, 0.78, 18, 10], [UU_J, 0.98, 2, -2], [UU_J + 0.5, 0.96, 2, 2], [UU_J + 0.76, 0.8, 14, 10], [UU_TK, 0.86, 10, 8], [UU_TK + 0.8, 0.92, 8, 6]],
      head: [[0, -4, 0], [UU_J, -16, 0], [UU_J + 0.8, -4, 0], [UU_TK, -8, 30], [UU_TK + 0.8, -20, -30]],
      hands: {
        L: [[0, free([0.34, 1.3, 0.24], [-0.2, 0.05, 1], [0.2, 0.95, 0.1])], [UU_J - 0.1, free([0.34, 1.3, 0.24], [-0.2, 0.05, 1], [0.2, 0.95, 0.1])], [UU_J + 0.12, UP_L], [UU_J + 0.6, UP_L], [UU_TK + 0.3, REST_L]],
        R: [[0, free([-0.34, 1.3, 0.24], [0.2, 0.05, 1], [-0.2, 0.95, 0.1])], [UU_J - 0.1, free([-0.34, 1.3, 0.24], [0.2, 0.05, 1], [-0.2, 0.95, 0.1])], [UU_J + 0.12, UP_R], [UU_J + 0.6, UP_R], [UU_TK + 0.3, REST_R]],
      },
    }),
    hold: join<Key>(
      [[0, 0, 1.14, 0.33], [2.4, 0, 1.18, 0.33], [UU_F, 0, 1.18, 0.33], [UU_F + 0.3, -0.08, 1.72, 0.32], [UU_F + 0.65, -0.08, 1.72, 0.32], [UU_S, -0.14, 1.12, 0.32]],
      uuFin.hold,
    ),
    free: [{ t0: uuFin.release, kind: "shot", vy: 0, bank: [0.34, [UU_RIM[0] - 0.16, 3.48, UU_RIM[1] + BOARD_Z - BALL_R]] }],
  },
  {
    slow: [[1.4, 2.4, 0.75], [UU_S, UU_TK + 0.7, 0.45]],
    steps: [
      { t: 0, end: 3.1, hold: 2.6, focus: ["legL"], cam: [-100, 9, 5.6, 1.05, 0.12], tip: "Chân trái làm trụ và không rời chỗ." },
      { t: 3.1, end: UU_S - 0.05, hold: UU_F + 0.6, focus: ["arms"], cam: [-96, 5, 5.4, 1.3, 0.14], tip: "Giơ bóng lên thật, mắt nhìn rổ, gối vẫn chùng." },
      { t: UU_S - 0.05, end: UU_S + 0.62, hold: UU_S + 0.56, focus: ["legR"], cam: [-142, 9, 5.6, 1.0, 0.14], tip: "Bước sát bên người kèm, vai hạ thấp, bóng ở phía xa họ." },
      { t: UU_S + 0.62, end: 8.6, hold: UU_TK + 0.55, focus: ["armR"], cam: [-128, 4, 8.4, 1.8, 0.42], tip: "Nhấc chân trụ rồi thì phải ném ngay, không được đặt xuống lại." },
    ],
  },
);
