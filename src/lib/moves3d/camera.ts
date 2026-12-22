import { DEG, type Vec3 } from "./math";
import type { Camera, Move } from "./move";
import type { Frame } from "./scene";

/** Vị trí mắt nhìn và điểm nhìn cho một góc máy, bám theo người chơi. */
export function placeCamera(move: Move, frame: Frame, [az, el, dist, y, toRim]: Camera) {
  const p = frame.poses[0].pelvis;
  const [rx, rz] = move.rim ?? move.look ?? [p[0], p[2]];
  const at: Vec3 = [p[0] + (rx - p[0]) * toRim, y, p[2] + (rz - p[2]) * toRim];
  const flat = Math.cos(el * DEG) * dist;
  const eye: Vec3 = [
    at[0] + flat * Math.sin(az * DEG),
    Math.max(0.25, at[1] + dist * Math.sin(el * DEG)),
    at[2] + flat * Math.cos(az * DEG),
  ];
  return { eye, at };
}
