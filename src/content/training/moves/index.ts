import type { Move } from "@/lib/moves3d/move";

const home = () => import("./basics-home");
const hoop = () => import("./basics-hoop");
const handles = () => import("./advanced-handles");
const drives = () => import("./advanced-drives");
const post = () => import("./advanced-post");

/** Động tác 3D của từng bài tập, chỉ tải khi người xem mở bài. */
export const MOVES = {
  "stationary-dribble": async () => (await home()).stationaryDribble,
  crossover: async () => (await home()).crossover,
  "defensive-slide": async () => (await home()).defensiveSlide,
  pivot: async () => (await home()).pivot,
  "wall-pass": async () => (await home()).wallPass,
  layup: async () => (await hoop()).layupMove,
  "form-shooting": async () => (await hoop()).formShooting,
  "catch-and-shoot": async () => (await hoop()).catchAndShoot,
  mikan: async () => (await hoop()).mikan,
  "box-out": async () => (await hoop()).boxOut,
  hesitation: async () => (await handles()).hesitation,
  "legs-back-dribble": async () => (await handles()).betweenLegsBehindBack,
  "pull-up": async () => (await handles()).pullUp,
  "step-back": async () => (await handles()).stepBack,
  floater: async () => (await drives()).floater,
  "euro-step": async () => (await drives()).euroStep,
  "up-and-under": async () => (await drives()).upAndUnder,
  fadeaway: async () => (await post()).fadeaway,
  "hook-shot": async () => (await post()).hookShot,
  "drop-step": async () => (await post()).dropStep,
} satisfies Record<string, () => Promise<Move>>;

export type MoveId = keyof typeof MOVES;
