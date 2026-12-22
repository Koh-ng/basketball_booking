import type { Key } from "@/lib/moves3d/math";
import { fromScene, type Move } from "@/lib/moves3d/move";
import type { Scene, Step } from "@/lib/moves3d/scene";
import {
  bounces, CHEST, DEF_L, DEF_R, drib, free, gait, grip, GUARD_L, GUARD_R, HOLD_L, HOLD_R, orbit, REST_L, REST_R, stance,
} from "./parts";

/* ---------- dẫn bóng tại chỗ ---------- */
const dribbleScene: Scene = {
  duration: 11.2,
  player: {
    root: [[0, 0, 0, 0]],
    feet: stance(0, 0, 0.2),
    body: [[0, 0.95, 4, 4], [1.2, 0.8, 20, 22], [8, 0.8, 20, 22], [8.6, 0.68, 26, 34], [11.2, 0.68, 26, 34]],
    head: [[0, 0, 0], [1.2, -6, 0], [11.2, -6, 0]],
    hands: {
      R: [[0, HOLD_R], [1.6, HOLD_R], [2, drib(-0.4, 0.82, 0.3)], [5.2, drib(-0.4, 0.82, 0.3)], [5.7, GUARD_R], [11.2, GUARD_R]],
      L: [[0, HOLD_L], [1.6, HOLD_L], [2, GUARD_L], [4.9, GUARD_L], [5.25, drib(0.4, 0.82, 0.3)], [8, drib(0.4, 0.82, 0.3)], [8.5, drib(0.4, 0.52, 0.32)], [11.2, drib(0.4, 0.52, 0.32)]],
    },
  },
  hold: [
    [0, ...CHEST], [1.2, 0, 1.0, 0.36], [1.6, 0, 1.0, 0.36], [2, -0.4, 0.82, 0.3],
    [5, -0.4, 0.82, 0.3], [5.5, 0.4, 0.82, 0.3], [8, 0.4, 0.82, 0.3], [8.5, 0.4, 0.52, 0.32], [11.2, 0.4, 0.52, 0.32],
  ],
  free: [...bounces(2, 5, 0.6), { t0: 5.05, t1: 5.5, kind: "drib" }, ...bounces(5.5, 5, 0.5), ...bounces(8.08, 1, 0.42), ...bounces(8.5, 7, 0.38)],
};
export const stationaryDribble: Move = fromScene(dribbleScene, {
  steps: [
    { t: 0, end: 2, hold: 1.5, focus: ["legs"], cam: [-38, 7, 4.6, 0.98, 0], tip: "Ngực ngẩng, đừng gù lưng xuống nhìn bóng." },
    { t: 2, end: 5, hold: 4.98, focus: ["handR"], cam: [-34, 6, 3.6, 0.85, 0], tip: "Lòng bàn tay không chạm bóng, tay kia đưa ra che." },
    { t: 5, end: 8, hold: 7.98, focus: ["handL"], cam: [34, 6, 3.6, 0.85, 0], tip: "Tay yếu cần tập lâu hơn tay thuận." },
    { t: 8, end: 11.2, hold: 11.1, focus: ["legs", "handL"], cam: [38, 5, 3.6, 0.72, 0], tip: "Hạ gối để thấp người, không cúi lưng." },
  ],
});

/* ---------- dẫn bóng đổi tay ---------- */
const crossRoot: Key[] = [
  [0, 0, -1.7, 0], [1.6, 0, -1.7, 0], [4.2, 0, -0.35, 0], [5.6, 0, -0.1, 0], [6.1, 0.18, 0.15, 14], [6.8, 0.5, 0.95, 10], [7.8, 0.5, 2.5, 0], [8.4, 0.5, 2.85, 0], [9.2, 0.5, 2.9, 0],
];
const crossWalk = gait(crossRoot, 1.7, 4.1, 0.6, "R");
const crossRun = gait(crossRoot, 5.95, 8.2, 0.375, "R");
export const crossover: Move = fromScene(
  {
    duration: 9.2,
    props: [{ kind: "cone", x: 0, z: 0.75 }, { kind: "cone", x: 0, z: 3.75 }],
    player: {
      root: crossRoot,
      feet: {
        L: { ...stance(0, -1.7).L, steps: [...crossWalk.L, ...crossRun.L] },
        R: { ...stance(0, -1.7).R, steps: [...crossWalk.R, ...crossRun.R] },
      },
      body: [[0, 0.88, 10, 10], [1.6, 0.88, 10, 10], [3.8, 0.84, 14, 14], [4.6, 0.7, 24, 26, -8, -6], [5.4, 0.7, 24, 26, -10, -8], [5.9, 0.72, 24, 28, 14, 6], [6.8, 0.84, 18, 20], [8.4, 0.86, 12, 12], [9.2, 0.88, 10, 10]],
      head: [[0, -4, 0], [4.6, -8, 0], [9.2, -4, 0]],
      hands: {
        R: [[0, drib(-0.4, 0.85, 0.3)], [4.4, drib(-0.4, 0.85, 0.3)], [4.7, drib(-0.42, 0.62, 0.32)], [5.5, drib(-0.42, 0.62, 0.32)], [5.7, free([-0.2, 0.66, 0.36], [0.85, -0.4, 0.1], [0.1, -0.2, 1])], [6.4, GUARD_R], [9.2, GUARD_R]],
        L: [[0, GUARD_L], [5.2, GUARD_L], [5.65, drib(0.42, 0.62, 0.32)], [6.1, drib(0.42, 0.62, 0.32)], [6.7, drib(0.4, 0.86, 0.38)], [9.2, drib(0.4, 0.86, 0.32)]],
      },
    },
    hold: [[0, -0.4, 0.85, 0.3], [4.4, -0.4, 0.85, 0.3], [4.8, -0.42, 0.62, 0.32], [5.45, -0.42, 0.62, 0.32], [5.85, 0.42, 0.62, 0.32], [6.1, 0.42, 0.62, 0.32], [6.6, 0.4, 0.86, 0.38], [9.2, 0.4, 0.86, 0.32]],
    free: [...bounces(0, 7, 0.6), { t0: 4.25, t1: 4.8, kind: "drib" }, { t0: 4.88, t1: 5.38, kind: "drib" }, { t0: 5.48, t1: 5.85, kind: "drib", floor: [0, 0.42] }, { t0: 5.95, t1: 6.5, kind: "drib" }, ...bounces(6.55, 5, 0.53)],
  },
  {
    look: [0, 2],
    slow: [[5.4, 6.2, 0.5]],
    steps: [
      { t: 0, end: 1.6, hold: 1.5, focus: [], cam: [-150, 13, 9.5, 0.9, 0.52], tip: "Chai nước hay giày dép đều làm mốc được." },
      { t: 1.6, end: 4.8, hold: 4.8, focus: ["legs"], cam: [-34, 8, 4.8, 0.85, 0], tip: "Hạ người trước khi đổi tay, không phải sau." },
      { t: 4.8, end: 6.1, hold: 5.9, focus: ["hands"], cam: [-14, 5, 3.6, 0.75, 0], tip: "Bóng càng thấp, người kèm càng khó cướp." },
      { t: 6.1, end: 9.2, hold: 8.4, focus: ["legs", "head"], cam: [-40, 10, 6.6, 0.9, 0.2], tip: "Bước đầu tiên sau khi đổi tay phải dài và nhanh nhất." },
    ],
  },
);

/* ---------- bước chân phòng thủ ---------- */
const slideSteps: { L: Step[]; R: Step[] } = { L: [], R: [] };
const slideRoot: Key[] = [[0, 0.75, 0, 0], [2.3, 0.75, 0, 0]];
{
  const W = 0.3;
  let x = 0.75;
  let t = 2.4;
  const slide = (dir: 1 | -1, n: number) => {
    const lead = dir < 0 ? "R" : "L";
    const trail = dir < 0 ? "L" : "R";
    for (let i = 0; i < n; i++) {
      x += dir * 0.5;
      slideSteps[lead].push({ t0: t, t1: t + 0.28, x: x + dir * W, z: 0.08, lift: 0.045 });
      slideSteps[trail].push({ t0: t + 0.3, t1: t + 0.56, x: x - dir * W, z: 0.08, lift: 0.035 });
      slideRoot.push([t + 0.5, x, 0, 0]);
      t += 0.62;
    }
  };
  slide(-1, 3); // sang phải, xem chậm từng nhịp
  t += 0.5;
  slideRoot.push([t, x, 0, 0]);
  slide(1, 3);
  t += 0.35;
  slideRoot.push([t, x, 0, 0]);
  slide(-1, 3);
  slideRoot.push([t + 0.4, x, 0, 0]);
}
export const defensiveSlide: Move = fromScene(
  {
    duration: 9.6,
    props: [{ kind: "cone", x: -1.45, z: 0.1 }, { kind: "cone", x: 1.45, z: 0.1 }],
    player: {
      root: slideRoot,
      feet: { L: { x: 1.05, z: 0.08, yaw: 10, steps: slideSteps.L }, R: { x: 0.45, z: 0.08, yaw: -10, steps: slideSteps.R } },
      body: [[0, 0.95, 4, 4], [1.2, 0.72, 26, 20], [9.6, 0.72, 26, 20]],
      head: [[0, 0, 0], [1.2, -6, 0]],
      hands: { L: [[0, REST_L], [1.2, DEF_L]], R: [[0, REST_R], [1.2, DEF_R]] },
    },
  },
  {
    steps: [
      { t: 0, end: 2.3, hold: 1.8, focus: ["legs", "arms"], cam: [-24, 7, 4.8, 0.95, 0], tip: "Trọng lượng dồn vào nửa trước bàn chân." },
      { t: 2.3, end: 4.7, hold: 4.6, focus: ["legL"], cam: [0, 7, 6, 0.9, 0], tip: "Chân trái đạp, chân phải bước ra trước." },
      { t: 4.7, end: 6.8, hold: 6.7, focus: ["feet"], cam: [0, 6, 4.6, 0.62, 0], tip: "Hai chân luôn cách nhau ít nhất bằng vai." },
      { t: 6.8, end: 9.6, hold: 9.4, focus: ["legs"], cam: [0, 8, 6.4, 0.9, 0], tip: "Đổi hướng bằng chân ngoài, đầu không nhấp nhô." },
    ],
  },
);

/* ---------- pivot và che bóng ---------- */
const PIVOT: [number, number] = [0.16, 0.08];
const swing = (t0: number, t1: number, yaw0: number, yaw1: number): Step[] => {
  const n = Math.max(2, Math.round(Math.abs(yaw1 - yaw0) / 60));
  return Array.from({ length: n }, (_, i) => {
    const yaw = yaw0 + ((yaw1 - yaw0) * (i + 1)) / n;
    const a = (yaw * Math.PI) / 180;
    return {
      t0: t0 + ((t1 - t0) * i) / n,
      t1: t0 + ((t1 - t0) * (i + 1)) / n - 0.02,
      x: PIVOT[0] - Math.cos(a) * 0.38,
      z: PIVOT[1] + Math.sin(a) * 0.38,
      yaw,
      lift: 0.05,
    };
  });
};
const spot = (t0: number, t1: number, yaw: number): Step => ({ t0, t1, x: PIVOT[0], z: PIVOT[1], yaw, lift: 0 });
export const pivot: Move = fromScene(
  {
    duration: 9.4,
    player: {
      root: [
        [0, 0, 0, 0], [3.4, 0, 0, 0],
        ...orbit(PIVOT, "L", 3.5, 4.6, 0, 110), ...orbit(PIVOT, "L", 5.2, 6.4, 110, -60), ...orbit(PIVOT, "L", 7.1, 8.1, -60, 0),
      ],
      feet: {
        L: { x: PIVOT[0], z: PIVOT[1], yaw: 0, steps: [spot(3.5, 4.6, 110), spot(5.2, 6.4, -60), spot(7.1, 8.1, 0)] },
        R: { x: -0.22, z: 0.08, yaw: 0, steps: [...swing(3.5, 4.6, 0, 110), ...swing(5.2, 6.4, 110, -60), ...swing(7.1, 8.1, -60, 0)] },
      },
      body: [[0, 0.93, 6, 6], [1, 0.8, 18, 18], [9.4, 0.8, 18, 18]],
      head: [[0, 0, 0], [9.4, -4, 0]],
      hands: {
        R: [[0, HOLD_R], [6.6, HOLD_R], [9.4, HOLD_R]],
        L: [[0, HOLD_L], [6.6, HOLD_L], [9.4, HOLD_L]],
      },
      elbows: { L: [[0, 1, -0.15, 0.05]], R: [[0, -1, -0.15, 0.05]] },
    },
    hold: [[0, 0, 1.2, 0.33], [6.6, 0, 1.2, 0.33], [7.2, -0.26, 1.1, 0.26], [8.2, -0.26, 1.1, 0.26], [9.4, -0.26, 1.1, 0.26]],
    other: {
      root: [[0, 0.95, 0.75, 232]],
      feet: { L: { x: 0.72, z: 0.86, yaw: 240 }, R: { x: 1.02, z: 0.5, yaw: 222 } },
      body: [[0, 0.82, 18, 14], [1.4, 0.8, 19, 15], [2.8, 0.82, 18, 14], [6.8, 0.82, 18, 14], [7.6, 0.8, 22, 22], [9.4, 0.8, 22, 22]],
      head: [[0, 0, 0]],
      hands: { L: [[0, DEF_L]], R: [[0, DEF_R]] },
    },
  },
  {
    look: [0.95, 0.75],
    steps: [
      { t: 0, end: 1.9, hold: 1.6, focus: ["arms"], cam: [-30, 7, 5.2, 0.98, 0.4], tip: "Khuỷu mở ra tạo khung che, nhưng không vung vào người khác." },
      { t: 1.9, end: 3.4, hold: 3, focus: ["legL", "feet"], cam: [-20, 6, 4.4, 0.88, 0], tip: "Ở đây chân trái làm trụ." },
      { t: 3.4, end: 6.6, hold: 6.5, focus: ["legL"], cam: [-34, 14, 5.6, 0.85, 0.45], tip: "Nhấc gót chân trụ lên một chút cho dễ xoay." },
      { t: 6.6, end: 9.4, hold: 8.2, focus: ["hands"], cam: [-24, 9, 5.4, 0.95, 0.45], tip: "Người màu xám là người kèm, bóng luôn ở phía bên kia." },
    ],
  },
);

/* ---------- chuyền vào tường ---------- */
const WALL = 2.9;
const PASS_R = free([-0.13, 1.33, 0.56], [-0.75, -0.35, 0.5], [0.1, -0.1, 1]);
const PASS_L = free([0.13, 1.33, 0.56], [0.75, -0.35, 0.5], [-0.1, -0.1, 1]);
const LOW_R = free([-0.13, 1.1, 0.55], [-0.7, -0.4, 0.4], [0.1, -0.5, 0.9]);
const LOW_L = free([0.13, 1.1, 0.55], [0.7, -0.4, 0.4], [-0.1, -0.5, 0.9]);
const PUSH_R = grip([0.85, 0.1, 0.55], [-0.05, 0.8, 0.6]);
const PUSH_L = grip([-0.85, 0.1, 0.55], [0.05, 0.8, 0.6]);
const passes = [2.9, 4.9, 6.1, 8.3, 9.7];
const passHold: Key[] = [[0, 0, 1.22, 0.3]];
const passR: Scene["player"]["hands"]["R"] = [[0, HOLD_R]];
const passL: Scene["player"]["hands"]["L"] = [[0, HOLD_L]];
const passBody: Key[] = [[0, 0.9, 8, 8], [2.3, 0.86, 12, 10]];
passes.forEach((t, i) => {
  const low = i >= 3;
  passHold.push([t - 0.35, 0, low ? 1.12 : 1.24, 0.24], [t, 0, low ? 1.06 : 1.3, 0.56], [t + 0.45, 0, 1.22, 0.5], [t + 0.95, 0, 1.22, 0.46], [t + 1.2, 0, 1.22, 0.3]);
  passR.push([t - 0.35, PUSH_R], [t, PUSH_R], [t + 0.16, low ? LOW_R : PASS_R], [t + 0.45, low ? LOW_R : PASS_R], [t + 0.85, HOLD_R], [t + 1.2, HOLD_R]);
  passL.push([t - 0.35, PUSH_L], [t, PUSH_L], [t + 0.16, low ? LOW_L : PASS_L], [t + 0.45, low ? LOW_L : PASS_L], [t + 0.85, HOLD_L], [t + 1.2, HOLD_L]);
  passBody.push([t - 0.3, 0.85, 10, 6], [t, 0.86, 16, 17], [t + 0.5, 0.86, 14, 12], [t + 0.8, 0.86, 12, 10]);
});
export const wallPass: Move = fromScene(
  {
    duration: 11.2,
    props: [{ kind: "wall", z: WALL }],
    player: {
      root: [[0, 0, -0.1, 0], [2.5, 0, -0.1, 0], [2.95, 0, 0.12, 0], [11.2, 0, 0.12, 0]],
      feet: { L: { ...stance(0, -0.1).L, steps: [{ t0: 2.5, t1: 2.88, x: 0.13, z: 0.42 }] }, R: stance(0, -0.1).R },
      body: passBody,
      head: [[0, 0, 0]],
      hands: { R: passR, L: passL },
    },
    hold: passHold,
    free: passes.map((t, i) => ({
      t0: t,
      t1: t + 0.95,
      kind: "arc" as const,
      via:
        i < 3
          ? [[t + 0.36, [0, 1.36, WALL - 0.125]] as [number, [number, number, number]]]
          : ([[t + 0.27, [0, 0.121, 1.95]], [t + 0.44, [0, 0.72, WALL - 0.125]]] as [number, [number, number, number]][]),
    })),
  },
  {
    look: [0, WALL],
    slow: [[2.6, 3.9, 0.55], [8, 9.3, 0.55]],
    steps: [
      { t: 0, end: 2.2, hold: 1.8, focus: [], cam: [-118, 8, 8, 1.2, 0.45], tip: "Ô vuông cam trên tường là điểm ngắm." },
      { t: 2.2, end: 4.4, hold: 3.1, focus: ["arms"], cam: [-62, 5, 5, 1.05, 0.12], tip: "Đẩy thẳng từ ngực ra, hai tay duỗi hết." },
      { t: 4.4, end: 7.6, hold: 7.4, focus: ["hands"], cam: [-108, 7, 7.6, 1.15, 0.45], tip: "Đưa tay ra đón bóng, đừng chờ bóng tới ngực." },
      { t: 7.6, end: 11.2, hold: 10.9, focus: ["hands"], cam: [-108, 7, 7.6, 1.05, 0.45], tip: "Chuyền đập đất dùng khi trước mặt có tay người kèm." },
    ],
  },
);

