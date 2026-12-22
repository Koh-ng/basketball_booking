/** Toán vector và quaternion tối giản cho hình 3D. Mét, Y hướng lên. */
export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];

export const V = {
  add: (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  len: (a: Vec3) => Math.hypot(a[0], a[1], a[2]),
  norm: (a: Vec3): Vec3 => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mix: (a: Vec3, b: Vec3, t: number): Vec3 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ],
};

/** Quaternion từ ba trục vuông góc. */
function fromBasis(x: Vec3, y: Vec3, z: Vec3): Quat {
  const t = x[0] + y[1] + z[2];
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}

export const DEG = Math.PI / 180;

export const Q = {
  id: [0, 0, 0, 1] as Quat,
  mul: (a: Quat, b: Quat): Quat => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ],
  axis: (a: Vec3, r: number): Quat => {
    const s = Math.sin(r / 2);
    return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)];
  },
  inv: (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]],
  rot: (q: Quat, v: Vec3): Vec3 => {
    const u: Vec3 = [q[0], q[1], q[2]];
    const t = V.mul(V.cross(u, v), 2);
    return V.add(V.add(v, V.mul(t, q[3])), V.cross(u, t));
  },
  slerp: (a: Quat, b: Quat, t: number): Quat => {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    const r = a.map((v, i) => v * (1 - t) + b[i] * s * t) as Quat;
    const l = Math.hypot(...r);
    return r.map((v) => v / l) as Quat;
  },
  /** Phép quay đưa cặp hướng (a0, b0) về (a, b). */
  frame: (a0: Vec3, b0: Vec3, a: Vec3, b: Vec3): Quat => {
    const basis = (p: Vec3, q: Vec3) => {
      const x = V.norm(p);
      const z = V.norm(V.cross(x, q));
      return fromBasis(x, V.cross(z, x), z);
    };
    return Q.mul(basis(a, b), Q.inv(basis(a0, b0)));
  },
  /** Ngửa (p), xoay ngang (y), nghiêng (r), tính bằng độ. */
  euler: (p: number, y: number, r: number): Quat =>
    Q.mul(
      Q.mul(Q.axis([0, 1, 0], y * DEG), Q.axis([1, 0, 0], p * DEG)),
      Q.axis([0, 0, 1], r * DEG),
    ),
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** Khung hình chính: [giây, ...giá trị]. */
export type Key = readonly number[];

/**
 * Nội suy Hermite đơn điệu giữa các khung hình chính, nên chuyển động mượt mà
 * không vọt lố ở những chỗ dừng.
 */
export function sample(track: readonly Key[], t: number, size: number): number[] {
  const n = track.length;
  const get = (j: number, k: number) => track[j][k + 1] ?? 0;
  const all = (f: (k: number) => number) => Array.from({ length: size }, (_, k) => f(k));
  if (t <= track[0][0]) return all((k) => get(0, k));
  if (t >= track[n - 1][0]) return all((k) => get(n - 1, k));
  let i = 0;
  while (track[i + 1][0] < t) i++;
  const T = (j: number) => track[j][0];
  const h = T(i + 1) - T(i) || 1e-6;
  const u = (t - T(i)) / h;
  return all((k) => {
    const slope = (j: number) => (get(j + 1, k) - get(j, k)) / (T(j + 1) - T(j) || 1e-6);
    const tangent = (j: number) => {
      if (j <= 0 || j >= n - 1) return 0;
      const a = slope(j - 1);
      const b = slope(j);
      if (a * b <= 0) return 0;
      const l = T(j) - T(j - 1);
      const r = T(j + 1) - T(j);
      return (3 * (l + r)) / ((2 * r + l) / a + (r + 2 * l) / b);
    };
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      get(i, k) * (2 * u3 - 3 * u2 + 1) +
      tangent(i) * h * (u3 - 2 * u2 + u) +
      get(i + 1, k) * (3 * u2 - 2 * u3) +
      tangent(i + 1) * h * (u3 - u2)
    );
  });
}
