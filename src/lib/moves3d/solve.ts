import { clamp, DEG, Q, V, type Quat, type Vec3 } from "./math";
import { BONE_INDEX, BONES, type Side } from "./rig";

/** Bàn tay: vị trí cổ tay, hướng lòng bàn tay (n) và hướng ngón tay (f). */
export type Hand = { p: Vec3; n: Vec3; f: Vec3 };

/** Bàn chân: x, độ cao, z của mũi chân; xoay ngang và độ nhấc gót tính bằng độ. */
export type Foot = [x: number, y: number, z: number, yaw: number, heel: number];

/** Tư thế một khung hình; IK lo phần khuỷu tay và đầu gối. Góc tính bằng độ. */
export type Pose = {
  pelvis: Vec3;
  pelvisR: Vec3;
  chestR: Vec3;
  headR: Vec3;
  hand: Record<Side, Hand>;
  /** Hướng khuỷu tay chỉ ra. */
  elbow: Record<Side, Vec3>;
  foot: Record<Side, Foot>;
  curl: number;
};

/** Tâm lòng bàn tay cách cổ tay, và tâm bóng cách lòng bàn tay. */
const PALM = 0.092;
const GAP = 0.141;
const UPPER_ARM = 0.29;
const FOREARM = 0.27;
const LEG = 0.43;

/** Đặt tay áp vào bóng có tâm ở c, lòng bàn tay hướng n, ngón tay hướng f. */
export function handOnBall(c: Vec3, n0: Vec3, f0: Vec3): Hand {
  const n = V.norm(n0);
  const f = V.norm(V.sub(f0, V.mul(n, V.dot(f0, n))));
  return { p: V.sub(V.sub(c, V.mul(n, GAP)), V.mul(f, PALM)), n, f };
}

/** IK hai khúc: tìm khớp giữa khi biết gốc, đích và hướng khớp chỉ ra. */
function limb(root: Vec3, target: Vec3, pole: Vec3, l1: number, l2: number) {
  const d = V.sub(target, root);
  const far = V.len(d);
  const reach = Math.min(far, (l1 + l2) * 0.9985);
  const t = V.norm(d);
  const p = V.norm(V.sub(pole, V.mul(t, V.dot(pole, t))));
  const a = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach);
  const b = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return {
    mid: V.add(root, V.add(V.mul(t, a), V.mul(p, b))),
    end: V.add(root, V.mul(t, reach)),
    hinge: V.norm(V.cross(p, t)),
    miss: far - reach,
  };
}

export type Solved = {
  /** Dual quaternion của từng xương, 8 số mỗi xương, đưa thẳng cho shader. */
  dq: Float32Array;
  /** Tay chân nào với không tới đích, tính bằng mét. Dùng để kiểm tra động tác. */
  miss: Record<string, number>;
};

export function solve(P: Pose): Solved {
  const rot: Quat[] = [];
  const pos: Vec3[] = [];
  const miss: Record<string, number> = {};
  const rest = (n: string) => BONES[BONE_INDEX[n]].at;
  const set = (n: string, r: Quat, p: Vec3) => {
    rot[BONE_INDEX[n]] = r;
    pos[BONE_INDEX[n]] = p;
  };
  /** Vị trí hiện tại của khớp `child`, gắn trên xương `parent`. */
  const joint = (parent: string, child: string | Vec3) => {
    const i = BONE_INDEX[parent];
    const at = typeof child === "string" ? rest(child) : child;
    return V.add(pos[i], Q.rot(rot[i], V.sub(at, BONES[i].at)));
  };

  const pelvis = Q.euler(...P.pelvisR);
  const chest = Q.euler(...P.chestR);
  const head = Q.euler(...P.headR);
  set("pelvis", pelvis, P.pelvis);
  set("spine", Q.slerp(pelvis, chest, 0.5), joint("pelvis", "spine"));
  set("chest", chest, joint("spine", "chest"));
  set("neck", Q.slerp(chest, head, 0.5), joint("chest", "neck"));
  set("head", head, joint("neck", "head"));

  for (const [s, m] of [["L", 1], ["R", -1]] as const) {
    // Vai nhô lên và đưa ra trước theo hướng tay.
    const hand = P.hand[s];
    const toHand = V.sub(hand.p, joint("chest", `upperArm${s}`));
    const dir = Q.rot(Q.inv(chest), V.norm(toHand));
    const up = Math.max(0, dir[1]);
    const fwd = Math.max(0, dir[2]);
    const clavicle = Q.mul(
      chest,
      Q.mul(
        Q.axis([0, 0, 1], m * (0.42 * up * up - 0.06)),
        Q.axis([0, 1, 0], -m * 0.22 * fwd),
      ),
    );
    set(`clavicle${s}`, clavicle, joint("chest", `clavicle${s}`));

    const shoulder = joint(`clavicle${s}`, `upperArm${s}`);
    const arm = limb(shoulder, hand.p, P.elbow[s], UPPER_ARM, FOREARM);
    miss[`arm${s}`] = arm.miss;
    const out: Vec3 = [m, 0, 0];
    const hinge: Vec3 = [0, -m, 0];
    set(`upperArm${s}`, Q.frame(out, hinge, V.sub(arm.mid, shoulder), arm.hinge), shoulder);
    const forearm = Q.frame(out, hinge, V.sub(arm.end, arm.mid), arm.hinge);
    set(`forearm${s}`, forearm, arm.mid);

    const n = V.norm(hand.n);
    const f = V.norm(V.sub(hand.f, V.mul(n, V.dot(hand.f, n))));
    const palm = Q.frame(out, [0, -1, 0], f, n);
    // Cẳng tay xoắn theo bàn tay, để cổ tay không bị vặn gãy.
    const rel = Q.mul(Q.inv(forearm), palm);
    let twist = 2 * Math.atan2(rel[0], rel[3]);
    if (twist > Math.PI) twist -= 2 * Math.PI;
    if (twist < -Math.PI) twist += 2 * Math.PI;
    set(
      `wrist${s}`,
      Q.mul(forearm, Q.axis([1, 0, 0], twist * 0.62)),
      joint(`forearm${s}`, `wrist${s}`),
    );
    set(`hand${s}`, palm, arm.end);
    const fingers = Q.mul(palm, Q.axis([0, 0, 1], -m * P.curl));
    set(`fingers${s}`, fingers, joint(`hand${s}`, `fingers${s}`));
    set(
      `tips${s}`,
      Q.mul(fingers, Q.axis([0, 0, 1], -m * P.curl * 1.1)),
      joint(`fingers${s}`, `tips${s}`),
    );

    // Chân: mũi chân đặt đúng chỗ, gót nhấc quanh mũi chân.
    const [fx, fy, fz, yaw, heel] = P.foot[s];
    const turn = Q.axis([0, 1, 0], yaw * DEG);
    const sole = Q.mul(turn, Q.axis([1, 0, 0], heel * DEG));
    const ball: Vec3 = [m * 0.107, 0.03, 0.09];
    const ankle = V.add([fx, fy + 0.03, fz], Q.rot(sole, V.sub(rest(`foot${s}`), ball)));
    const hip = joint("pelvis", `thigh${s}`);
    const leg = limb(hip, ankle, Q.rot(turn, [m * 0.12, 0, 1]), LEG, LEG);
    miss[`leg${s}`] = leg.miss;
    const down: Vec3 = [0, -1, 0];
    const side: Vec3 = [1, 0, 0];
    set(`thigh${s}`, Q.frame(down, side, V.sub(leg.mid, hip), leg.hinge), hip);
    set(`shin${s}`, Q.frame(down, side, V.sub(leg.end, leg.mid), leg.hinge), leg.mid);
    set(`foot${s}`, sole, leg.end);
    // Chạm đất thì ngón chân áp sàn, trên không thì theo bàn chân.
    const flat = 1 - clamp(fy / 0.1);
    set(
      `toes${s}`,
      Q.mul(turn, Q.axis([1, 0, 0], heel * (1 - flat) * DEG)),
      joint(`foot${s}`, `toes${s}`),
    );
  }

  const dq = new Float32Array(BONES.length * 8);
  BONES.forEach((b, i) => {
    let r = rot[i];
    const p = V.sub(pos[i], Q.rot(r, b.at));
    const o = b.parent * 8;
    if (o >= 0 && dq[o] * r[0] + dq[o + 1] * r[1] + dq[o + 2] * r[2] + dq[o + 3] * r[3] < 0) {
      r = r.map((v) => -v) as Quat;
    }
    dq.set(r, i * 8);
    dq.set(Q.mul([p[0], p[1], p[2], 0], r).map((v) => v / 2), i * 8 + 4);
  });
  return { dq, miss };
}

/** Lật trái phải cả tư thế. */
export function mirrorPose(P: Pose): Pose {
  const v = (a: Vec3): Vec3 => [-a[0], a[1], a[2]];
  const r = (a: Vec3): Vec3 => [a[0], -a[1], -a[2]];
  const h = (a: Hand): Hand => ({ p: v(a.p), n: v(a.n), f: v(a.f) });
  const f = (a: Foot): Foot => [-a[0], a[1], a[2], -a[3], a[4]];
  return {
    pelvis: v(P.pelvis),
    pelvisR: r(P.pelvisR),
    chestR: r(P.chestR),
    headR: r(P.headR),
    hand: { L: h(P.hand.R), R: h(P.hand.L) },
    elbow: { L: v(P.elbow.R), R: v(P.elbow.L) },
    foot: { L: f(P.foot.R), R: f(P.foot.L) },
    curl: P.curl,
  };
}
