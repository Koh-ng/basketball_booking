import type { Key } from "@/lib/moves3d/math";
import { fromScene, type Move } from "@/lib/moves3d/move";
import type { Body, Free, HandKey, Step } from "@/lib/moves3d/scene";
import { bounces, defender, drib, free, gait, grip, GUARD_L, GUARD_R, join, jumpShot, land, stance, UP_L, UP_R, DEF_L, DEF_R } from "./parts";

const RIGHT = drib(-0.4, 0.85, 0.3);

/* ---------- hesitation ---------- */
const heRoot: Key[] = [
  [0, 0, -3.1, 0], [2.4, 0, -0.95, 0], [2.9, 0, -0.72, 0], [5.6, 0, -0.72, 0], [6.1, -0.3, -0.35, -14],
  [6.7, -0.72, 0.65, -8], [7.3, -0.72, 1.85, 0], [8, -0.68, 2.9, 0], [9.4, -0.68, 3.05, 0],
];
const heIn = gait(heRoot, 0.05, 2.4, 0.42, "R");
const heOut = gait(heRoot, 5.75, 7.9, 0.32, "R");
const heStop = stance(0, -0.72, 0.18);
const heDef: Body = (() => {
  const a = defender(0.08, -0.05);
  const b = defender(0.08, 0.62);
  const turned = stance(0.18, 0.8, 0.2, 285);
  return {
    ...a,
    root: [[0, 0.08, -0.05, 180], [1.2, 0.08, -0.05, 180], [2.6, 0.08, 0.62, 180], [6, 0.08, 0.62, 180], [6.9, 0.18, 0.8, 285], [9.4, 0.18, 0.8, 285]],
    feet: {
      L: { ...a.feet.L, steps: [{ t0: 1.3, t1: 1.6, x: a.feet.L.x, z: 0.2 }, { t0: 2, t1: 2.3, x: b.feet.L.x, z: b.feet.L.z }, { t0: 6.45, t1: 6.9, ...turned.L }] },
      R: { ...a.feet.R, steps: [{ t0: 1.65, t1: 1.95, x: a.feet.R.x, z: 0.2 }, { t0: 2.35, t1: 2.65, x: b.feet.R.x, z: b.feet.R.z }, { t0: 6.05, t1: 6.45, ...turned.R }] },
    },
    body: [[0, 0.8, 20, 14], [2.9, 0.8, 20, 14], [3.6, 0.95, 5, 4], [5.9, 0.95, 5, 4], [6.6, 0.88, 12, 10], [9.4, 0.88, 12, 10]],
    hands: {
      L: [[0, DEF_L], [2.9, DEF_L], [3.6, DEF_L], [9.4, DEF_L]],
      R: [[0, DEF_R], [2.9, DEF_R], [3.6, UP_R], [5.9, UP_R], [6.6, DEF_R], [9.4, DEF_R]],
    },
  };
})();
export const hesitation: Move = fromScene(
  {
    duration: 9.4,
    player: {
      root: heRoot,
      feet: {
        L: { ...stance(0, -3.1).L, steps: [...heIn.L.filter((s) => s.t1 < 2.45), { t0: 2.5, t1: 2.85, ...heStop.L }, ...heOut.L] },
        R: { ...stance(0, -3.1).R, steps: [...heIn.R.filter((s) => s.t1 < 2.45), { t0: 2.85, t1: 3.15, ...heStop.R }, ...heOut.R] },
      },
      body: [
        [0, 0.86, 14, 14], [2.4, 0.86, 14, 14], [3.3, 0.94, 4, 2], [4.4, 0.94, 4, 2], [5.1, 0.72, 24, 28, 10, -8], [5.7, 0.72, 24, 28, 10, -8],
        [6.3, 0.78, 24, 26, 6, -4], [7.4, 0.86, 16, 16], [9.4, 0.88, 12, 12],
      ],
      head: [[0, -4, 0], [2.6, -4, 0], [3.3, -16, 0], [4.4, -16, 0], [5.1, -8, 0], [9.4, -6, 0]],
      hands: {
        R: [[0, RIGHT], [2.6, RIGHT], [3.2, drib(-0.4, 0.95, 0.26)], [4.4, drib(-0.4, 0.95, 0.26)], [5, drib(-0.42, 0.7, 0.3)], [5.8, drib(-0.42, 0.7, 0.3)], [6.3, drib(-0.42, 0.82, 0.46)], [7.4, RIGHT], [9.4, RIGHT]],
        L: [[0, GUARD_L], [9.4, GUARD_L]],
      },
    },
    other: heDef,
    hold: [
      [0, -0.4, 0.85, 0.3], [2.6, -0.4, 0.85, 0.3], [3.2, -0.4, 0.95, 0.26], [4.4, -0.4, 0.95, 0.26], [5, -0.42, 0.7, 0.3], [5.8, -0.42, 0.7, 0.3],
      [6.3, -0.42, 0.82, 0.46], [7.4, -0.4, 0.85, 0.3], [9.4, -0.4, 0.85, 0.3],
    ],
    free: [...bounces(0, 4, 0.62), ...bounces(2.55, 1, 0.65), ...bounces(3.75, 1, 0.75), ...bounces(4.55, 2, 0.5), ...bounces(5.72, 1, 0.6), ...bounces(6.35, 5, 0.58)],
  },
  {
    look: [0, 0.4],
    slow: [[5.6, 6.7, 0.55]],
    steps: [
      { t: 0, end: 2.45, hold: 2.35, focus: [], cam: [-58, 10, 7.6, 0.9, 0.42], tip: "Chạy tốc độ vừa, để dành sức cho bước cuối." },
      { t: 2.45, end: 4.5, hold: 4.2, focus: ["body", "head"], cam: [-68, 6, 5, 1, 0.5], tip: "Dựng người và ngước mắt làm họ tưởng bạn sắp ném." },
      { t: 4.5, end: 5.65, hold: 5.6, focus: ["legs"], cam: [-60, 6, 5, 0.9, 0.5], tip: "Thấy người kèm đứng thẳng lên là lúc đi." },
      { t: 5.65, end: 9.4, hold: 8.4, focus: ["legs"], cam: [-54, 12, 6.8, 0.85, 0.3], tip: "Vai đi sát hông người kèm, đừng chạy vòng rộng." },
    ],
  },
);

/* ---------- đổi tay qua chân, sau lưng ---------- */
const LR = drib(-0.42, 0.72, 0.28);
const LL = drib(0.46, 0.76, -0.02);
const PR: [number, number, number] = [-0.42, 0.72, 0.28];
const PL: [number, number, number] = [0.46, 0.76, -0.02];
const wrap = grip([-0.8, -0.2, 0.55], [0.1, -0.75, -0.65]);
const bl: { hold: Key[]; free: Free[]; R: [number, HandKey][]; L: [number, HandKey][]; body: Key[] } = {
  hold: [[0, ...PR]],
  free: [],
  R: [[0, LR]],
  L: [[0, GUARD_L]],
  body: [[0, 0.8, 18, 20, 0, 0]],
};
/** Qua giữa hai chân, từ tay phải sang tay trái, bóng rời tay ở t. */
function through(t: number) {
  bl.hold.push([t, ...PR], [t + 0.5, ...PL]);
  bl.free.push({ t0: t, t1: t + 0.5, kind: "drib", floor: [0.12, 0.08] });
  bl.R.push([t - 0.02, LR], [t + 0.16, free([-0.24, 0.72, 0.24], [0.85, -0.4, 0], [0.1, -0.5, 0.85])], [t + 0.6, GUARD_R]);
  bl.L.push([t - 0.1, GUARD_L], [t + 0.3, LL]);
  bl.body.push([t - 0.4, 0.8, 18, 20, 0], [t, 0.74, 24, 24, 12, 0], [t + 0.5, 0.76, 22, 22, -6]);
}
/** Vòng sau lưng, từ tay trái về tay phải. Bắt đầu kéo bóng ở t. */
function behind(t: number) {
  const rel = t + 0.42;
  bl.hold.push([t, ...PL], [t + 0.22, 0.42, 0.79, -0.22], [rel, 0.16, 0.8, -0.44], [rel + 0.62, ...PR]);
  bl.free.push({ t0: rel, t1: rel + 0.62, kind: "arc", via: [[rel + 0.36, [-0.55, 0.121, -0.14]]] });
  bl.L.push([t - 0.02, LL], [t + 0.2, wrap], [rel, wrap], [rel + 0.2, free([0.14, 0.9, -0.36], [-0.8, 0, 0.5], [-0.5, -0.8, -0.2])], [rel + 0.7, GUARD_L]);
  bl.R.push([t, GUARD_R], [rel + 0.3, LR]);
  bl.body.push([t - 0.2, 0.8, 18, 18, 0], [t + 0.25, 0.86, 12, 10, 14], [rel, 0.86, 12, 10, 16], [rel + 0.62, 0.8, 18, 20, 0]);
}
bl.free.push(...bounces(0, 5, 0.5));
through(3.1);
bl.free.push(...bounces(3.65, 5, 0.5));
behind(6.3);
bl.free.push(...bounces(7.38, 2, 0.5));
through(8.5);
bl.free.push(...bounces(9.05, 1, 0.5));
behind(9.7);
bl.free.push(...bounces(10.76, 1, 0.5));
through(11.3);
bl.free.push(...bounces(11.85, 1, 0.5));
bl.free.unshift(...bounces(2.5, 1, 0.5));
bl.free.sort((a, b) => a.t0 - b.t0);
export const betweenLegsBehindBack: Move = fromScene(
  {
    duration: 12.35,
    player: {
      root: [[0, 0, 0, 0]],
      feet: { L: { x: 0.24, z: 0.42, yaw: 6 }, R: { x: -0.24, z: -0.24, yaw: -12 } },
      body: bl.body,
      head: [[0, -6, 0]],
      hands: { R: bl.R, L: bl.L },
    },
    hold: bl.hold,
    free: bl.free,
  },
  {
    slow: [[3, 3.75, 0.4], [6.2, 7.4, 0.4]],
    steps: [
      { t: 0, end: 2.9, hold: 2.4, focus: ["legs"], cam: [-52, 7, 4.6, 0.82, 0], tip: "Hai chân cách nhau đủ rộng cho bóng chui qua." },
      { t: 2.9, end: 5.8, hold: 3.62, focus: ["hands"], cam: [-24, 8, 4.4, 0.78, 0], tip: "Bóng chạm sàn ngay dưới người, giữa hai bàn chân." },
      { t: 5.8, end: 8.2, hold: 7.3, focus: ["handL"], cam: [172, 10, 4.6, 0.85, 0], tip: "Kéo bóng sát lưng quần, tay kia chờ sẵn bên hông." },
      { t: 8.2, end: 12.35, hold: 12.3, focus: ["hands"], cam: [-58, 9, 4.8, 0.82, 0], tip: "Chậm mà đều trước, nhanh dần sau." },
    ],
  },
);

/* ---------- pull-up jumper ---------- */
const puRoot: Key[] = [[0, 0, -2.7, 0], [2.6, 0, -0.35, 0], [3.0, 0, -0.06, 0], [3.4, 0, 0, 0], [9, 0, 0, 0]];
const puGait = gait(puRoot, 0.05, 2.2, 0.43, "R");
const pu = jumpShot(3.0, 3.75, 0.36, 5.6);
const puStance = stance(0, 0, 0.17);
export const pullUp: Move = fromScene(
  {
    duration: 8,
    rim: [-0.12, 3.6],
    player: {
      root: puRoot,
      jumps: [[3.75, 0.36]],
      feet: {
        L: { ...stance(0, -2.7).L, steps: [...puGait.L, { t0: 2.36, t1: 2.72, ...puStance.L, lift: 0.08 }, land(3.75, 0.36, 0, 0).L] },
        R: { ...stance(0, -2.7).R, steps: [...puGait.R, { t0: 2.72, t1: 3.05, ...puStance.R, lift: 0.08 }, land(3.75, 0.36, 0, 0).R] },
      },
      body: join<Key>([[0, 0.84, 18, 18], [2.4, 0.82, 16, 18]], pu.body),
      head: join<Key>([[0, -8, 0]], pu.head),
      hands: {
        R: join<[number, HandKey]>([[0, RIGHT], [2.72, RIGHT]], pu.R),
        L: join<[number, HandKey]>([[0, GUARD_L], [2.6, GUARD_L]], pu.L),
      },
      elbows: { R: pu.elbowR, L: pu.elbowL },
    },
    hold: join<Key>([[0, -0.4, 0.85, 0.3], [2.72, -0.4, 0.85, 0.3]], pu.hold),
    free: [...bounces(0, 4, 0.545), ...bounces(2.2, 1, 0.52), pu.free],
  },
  {
    slow: [[2.4, 3.2, 0.6], [3.6, 4.5, 0.45]],
    steps: [
      { t: 0, end: 2.2, hold: 2.15, focus: ["legs"], cam: [-112, 8, 7.8, 1.1, 0.16], tip: "Dẫn như thể bạn sẽ đi thẳng tới rổ." },
      { t: 2.2, end: 3.3, hold: 3.25, focus: ["feet", "hands"], cam: [-92, 5, 5.4, 0.98, 0.04], tip: "Nhịp dẫn cuối đập mạnh để bóng nảy lên tay nhanh." },
      { t: 3.3, end: 4.55, hold: 4.2, focus: ["armR"], cam: [-132, 3, 9.8, 2, 0.5], tip: "Bật thẳng lên, không trôi về trước." },
      { t: 4.55, end: 8, hold: 5.6, focus: ["feet"], cam: [-132, 5, 9.8, 1.9, 0.5], tip: "Đáp lệch ra trước nghĩa là bạn chưa dừng hẳn." },
    ],
  },
);

/* ---------- step-back ---------- */
const SB = -0.95; // chỗ đáp sau khi lùi
const sbRoot: Key[] = [[0, 0, -2.4, 0], [2.4, 0, -0.32, 0], [2.95, 0, -0.1, 0], [3.4, 0, -0.1, 0], [4.05, 0, SB, 0], [9.2, 0, SB, 0]];
const sbGait = gait(sbRoot, 0.05, 2, 0.39, "L");
const sb = jumpShot(4.0, 4.75, 0.36, 6);
const sbStance = stance(0, SB, 0.17);
const back = (t0: number, t1: number, x: number, z: number, yaw = 180): Step => ({ t0, t1, x, z, yaw, lift: 0.06 });
export const stepBack: Move = fromScene(
  {
    duration: 9.2,
    rim: [-0.12, 3.5],
    player: {
      root: sbRoot,
      jumps: [[3.44, 0.05], [4.75, 0.36]],
      feet: {
        L: { ...stance(0, -2.4).L, steps: [...sbGait.L, { t0: 2.45, t1: 2.88, x: 0.14, z: 0.34, yaw: 4 }, { t0: 3.44, t1: 4.08, ...sbStance.L, lift: 0.06 }, land(4.75, 0.36, 0, SB).L] },
        R: { ...stance(0, -2.4).R, steps: [...sbGait.R, { t0: 3.3, t1: 3.8, ...sbStance.R, lift: 0.08 }, land(4.75, 0.36, 0, SB).R] },
      },
      body: join<Key>([[0, 0.84, 18, 18], [2.4, 0.82, 18, 20], [2.95, 0.72, 22, 24, 12], [3.35, 0.72, 22, 22, 12], [3.65, 0.86, 4, 2, 6]], sb.body),
      head: join<Key>([[0, -8, 0]], sb.head),
      hands: {
        R: join<[number, HandKey]>([[0, RIGHT], [2.7, RIGHT], [3, drib(-0.4, 0.68, 0.3)], [3.7, drib(-0.36, 0.78, 0.3)]], sb.R),
        L: join<[number, HandKey]>([[0, GUARD_L], [3.6, GUARD_L]], sb.L),
      },
      elbows: { R: sb.elbowR, L: sb.elbowL },
    },
    other: {
      root: [[0, 0.12, -0.2, 180], [0.8, 0.12, -0.2, 180], [2.4, 0.12, 0.85, 180], [3, 0.12, 1.1, 180], [3.7, 0.12, 1.4, 180], [4.6, 0.12, 1.3, 180], [5.2, 0.12, 0.85, 180], [9.2, 0.12, 0.85, 180]],
      feet: {
        L: { x: -0.13, z: -0.28, yaw: 192, steps: [back(0.9, 1.3, -0.13, 0.25, 192), back(1.75, 2.15, -0.13, 0.75, 192), back(2.65, 3.0, -0.13, 1.1, 192), back(3.4, 3.75, -0.13, 1.35, 192), back(4.6, 5, -0.13, 0.75, 192)] },
        R: { x: 0.37, z: -0.28, yaw: 168, steps: [back(1.3, 1.7, 0.37, 0.35, 168), back(2.2, 2.6, 0.37, 0.95, 168), back(3.05, 3.4, 0.37, 1.35, 168), back(5, 5.4, 0.37, 0.8, 168)] },
      },
      body: [[0, 0.8, 20, 14], [2.9, 0.8, 18, 10], [3.6, 0.86, 2, -6], [4.4, 0.86, 8, 2], [5.2, 0.92, 8, 8], [9.2, 0.92, 8, 8]],
      head: [[0, -4, 0], [4.6, -4, 0], [5.2, -20, 0]],
      hands: {
        L: [[0, DEF_L], [4.5, DEF_L], [5.1, UP_L], [6, UP_L], [6.8, DEF_L]],
        R: [[0, DEF_R]],
      },
    },
    hold: join<Key>([[0, -0.4, 0.85, 0.3], [2.7, -0.4, 0.85, 0.3], [3, -0.4, 0.68, 0.3], [3.7, -0.36, 0.78, 0.3]], sb.hold),
    free: [...bounces(0, 4, 0.6), ...bounces(2.42, 1, 0.55), ...bounces(3.05, 1, 0.62), sb.free],
  },
  {
    slow: [[2.8, 4.1, 0.5], [4.7, 5.4, 0.5]],
    steps: [
      { t: 0, end: 2.4, hold: 2.3, focus: ["legs"], cam: [-80, 8, 7.6, 1, 0.26], tip: "Phải đi mạnh thật thì người kèm mới lùi." },
      { t: 2.4, end: 3.3, hold: 3.25, focus: ["legL"], cam: [-74, 5, 5.4, 0.92, 0.16], tip: "Gối chùng xuống như lò xo sắp bật." },
      { t: 3.3, end: 4.35, hold: 4.3, focus: ["legs"], cam: [-84, 6, 7, 1, 0.26], tip: "Chân phải chạm trước, chân trái theo sau, rồi đứng vững." },
      { t: 4.35, end: 9.2, hold: 5.15, focus: ["armR"], cam: [-134, 4, 10.4, 1.95, 0.52], tip: "Đứng vững rồi mới ném, đừng ném khi còn đang trôi lùi." },
    ],
  },
);
