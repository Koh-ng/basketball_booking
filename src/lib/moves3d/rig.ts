import type { Vec3 } from "./math";

/**
 * Khung xương ở tư thế nghỉ: đứng dang tay chữ T, mặt nhìn về +Z, tay trái ở +X.
 * Thứ tự xương phải khớp với tệp lưới do scripts/bake-athlete.mjs sinh ra.
 */
export type Side = "L" | "R";
export type Bone = { name: string; parent: number; at: Vec3 };

export const BONES: Bone[] = [];

function add(name: string, parent: number, at: Vec3) {
  BONES.push({ name, parent, at });
  return BONES.length - 1;
}

add("pelvis", -1, [0, 0.98, 0]);
add("spine", 0, [0, 1.08, 0]);
add("chest", 1, [0, 1.25, 0]);
add("neck", 2, [0, 1.5, -0.01]);
add("head", 3, [0, 1.62, 0]);
for (const [s, m] of [["L", 1], ["R", -1]] as const) {
  const clavicle = add(`clavicle${s}`, 2, [m * 0.03, 1.47, 0]);
  const upperArm = add(`upperArm${s}`, clavicle, [m * 0.2, 1.46, 0]);
  const forearm = add(`forearm${s}`, upperArm, [m * 0.49, 1.46, 0]);
  const wrist = add(`wrist${s}`, forearm, [m * 0.62, 1.46, 0]);
  const hand = add(`hand${s}`, wrist, [m * 0.76, 1.46, 0]);
  const fingers = add(`fingers${s}`, hand, [m * 0.853, 1.46, 0]);
  add(`tips${s}`, fingers, [m * 0.893, 1.46, 0]);
  const thigh = add(`thigh${s}`, 0, [m * 0.1, 0.95, 0]);
  const shin = add(`shin${s}`, thigh, [m * 0.105, 0.52, 0.005]);
  const foot = add(`foot${s}`, shin, [m * 0.105, 0.09, -0.02]);
  add(`toes${s}`, foot, [m * 0.107, 0.03, 0.09]);
}

export const BONE_INDEX: Record<string, number> = Object.fromEntries(
  BONES.map((b, i) => [b.name, i]),
);
