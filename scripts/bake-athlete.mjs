/**
 * Nặn người que cho động tác 3D rồi ghi ra public/training/3d/athlete.bin.gz.
 * Hình khối tự làm bằng hàm khoảng cách (SDF), không dùng mô hình bên ngoài.
 * Chạy lại khi đổi dáng người: npx tsx scripts/bake-athlete.mjs
 * Khớp phải trùng với src/lib/moves3d/rig.ts.
 */
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { BONES } from "../src/lib/moves3d/rig.ts";

/* ---------- hình khối ---------- */
const blend = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};
const union = (k, ...shapes) => (x, y, z) =>
  shapes.reduce((d, s) => blend(d, s(x, y, z), k), Infinity);
const mirrored = (f) => (x, y, z) => f(Math.abs(x), y, z);
const sphere = (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
/** Ống bo tròn hai đầu, bán kính đổi dần. */
const tube = (a, b, r1, r2) => (x, y, z) => {
  const d = b.map((v, i) => v - a[i]);
  const q = [x - a[0], y - a[1], z - a[2]];
  const t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
  return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - (r1 + (r2 - r1) * t);
};
const roundBox = (c, b, r) => (x, y, z) => {
  const q = [Math.abs(x - c[0]) - b[0] + r, Math.abs(y - c[1]) - b[1] + r, Math.abs(z - c[2]) - b[2] + r];
  return Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(0, Math.max(...q)) - r;
};

const head = sphere([0, 1.745, 0.008], 0.136);
const torso = mirrored(
  union(
    0.05,
    tube([0, 1.62, 0], [0, 0.98, 0], 0.036, 0.046),
    tube([0, 1.475, 0], [0.2, 1.46, 0], 0.036, 0.037),
    tube([0, 0.985, 0], [0.1, 0.95, 0], 0.044, 0.042),
  ),
);
const arm = mirrored(tube([0.17, 1.46, 0], [0.77, 1.46, 0], 0.037, 0.031));
const leg = mirrored(
  union(
    0.01,
    tube([0.1, 0.96, 0], [0.105, 0.52, 0.005], 0.042, 0.04),
    tube([0.105, 0.53, 0.005], [0.105, 0.085, -0.02], 0.04, 0.036),
  ),
);
const hand = mirrored(
  union(
    0.014,
    roundBox([0.845, 1.459, 0], [0.082, 0.0185, 0.04], 0.018),
    tube([0.755, 1.46, 0], [0.79, 1.46, 0], 0.031, 0.024),
    tube([0.785, 1.456, 0.026], [0.835, 1.45, 0.068], 0.018, 0.0155),
  ),
);
const upperShoe = union(
  0.03,
  tube([0.105, 0.05, -0.045], [0.107, 0.04, 0.13], 0.05, 0.044),
  tube([0.105, 0.06, -0.02], [0.105, 0.1, -0.02], 0.042, 0.04),
);
const shoe = mirrored((x, y, z) => -blend(-upperShoe(x, y, z), y, 0.012));

/* ---------- lưới (surface nets) ---------- */
function surface(f, [lo, hi], h) {
  const [nx, ny, nz] = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1);
  const at = (i, j, k) => (k * ny + j) * nx + i;
  const v = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const id = new Int32Array(v.length).fill(-1);
  const points = [];
  const tris = [];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const sum = [0, 0, 0];
        let c = 0;
        const g = Array.from({ length: 8 }, (_, q) => v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
        for (let a = 0; a < 8; a++)
          for (const b of [1, 2, 4]) {
            if (a & b || g[a] < 0 === g[a | b] < 0) continue;
            const t = g[a] / (g[a] - g[a | b]);
            c++;
            sum[0] += (a & 1) + (b === 1 ? t : 0);
            sum[1] += ((a >> 1) & 1) + (b === 2 ? t : 0);
            sum[2] += (a >> 2) + (b === 4 ? t : 0);
          }
        if (!c) continue;
        id[at(i, j, k)] = points.length;
        points.push([lo[0] + (i + sum[0] / c) * h, lo[1] + (j + sum[1] / c) * h, lo[2] + (k + sum[2] / c) * h]);
      }
  const quad = (a, b, c, d, flip) => tris.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = v[at(i, j, k)] < 0;
        const e = (a, b, c) => id[at(i + a, j + b, k + c)];
        if (s !== v[at(i + 1, j, k)] < 0) quad(e(0, -1, -1), e(0, 0, -1), e(0, 0, 0), e(0, -1, 0), !s);
        if (s !== v[at(i, j + 1, k)] < 0) quad(e(-1, 0, -1), e(-1, 0, 0), e(0, 0, 0), e(0, 0, -1), !s);
        if (s !== v[at(i, j, k + 1)] < 0) quad(e(-1, -1, 0), e(0, -1, 0), e(0, 0, 0), e(-1, 0, 0), !s);
      }
  return { points, tris };
}

/** Đẩy điểm lưới về đúng mặt hình và lấy pháp tuyến. */
function refine(f, p) {
  const e = 0.002;
  const grad = (q) => {
    const g = [0, 1, 2].map((i) => {
      const a = [...q];
      const b = [...q];
      a[i] += e;
      b[i] -= e;
      return f(...a) - f(...b);
    });
    const l = Math.hypot(...g) || 1;
    return g.map((v) => v / l);
  };
  let q = p;
  for (let i = 0; i < 2; i++) {
    const n = grad(q);
    const d = Math.max(-0.005, Math.min(0.005, f(...q)));
    q = q.map((v, k) => v - n[k] * d);
  }
  return [q, grad(q)];
}

/* ---------- gắn da vào xương ---------- */
const index = Object.fromEntries(BONES.map((b, i) => [b.name, i]));
/** Đoạn thẳng đại diện cho mỗi xương, chừa khoảng trống ở khớp để gập mềm. */
const SEGMENTS = {
  pelvis: [[0, 0.98, 0], [0, 1.06, 0]],
  spine: [[0, 1.08, 0], [0, 1.2, 0]],
  chest: [[0, 1.25, 0], [0, 1.42, 0]],
  neck: [[0, 1.5, -0.01], [0, 1.58, 0]],
  clavicle: [[0.03, 1.47, 0], [0.17, 1.46, 0]],
  upperArm: [[0.2, 1.46, 0], [0.47, 1.46, 0]],
  forearm: [[0.49, 1.46, 0], [0.6, 1.46, 0]],
  wrist: [[0.62, 1.46, 0], [0.75, 1.46, 0]],
  thigh: [[0.1, 0.95, 0], [0.105, 0.56, 0.005]],
  shin: [[0.105, 0.52, 0.005], [0.105, 0.13, -0.018]],
  foot: [[0.105, 0.09, -0.02], [0.106, 0.05, 0.05]],
};
const SIDED = { torso: ["clavicle"], arm: ["clavicle", "upperArm", "forearm", "wrist"], leg: ["thigh", "shin", "foot"] };
const CENTRAL = { torso: ["neck", "chest", "spine", "pelvis"], arm: [], leg: ["pelvis"] };
const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));

function weights(part, p) {
  const s = p[0] >= 0 ? "L" : "R";
  const x = Math.abs(p[0]);
  if (part === "head") return [["head", 1]];
  if (part === "shoe") {
    const t = ramp(p[2], 0.055, 0.105);
    return [[`toes${s}`, t], [`foot${s}`, 1 - t]];
  }
  if (part === "hand") {
    const w = ramp(x, 0.735, 0.775);
    const thumb = p[2] > 0.047 + (x > 0.85 ? 0.02 : 0) || (p[2] > 0.03 && x < 0.84);
    const a = thumb ? 0 : ramp(x, 0.84, 0.868);
    const b = thumb ? 0 : ramp(x, 0.883, 0.905);
    return [[`wrist${s}`, 1 - w], [`hand${s}`, w * (1 - a)], [`fingers${s}`, a * (1 - b)], [`tips${s}`, b]];
  }
  const q = [x, p[1], p[2]];
  const w = [...CENTRAL[part].map((n) => [n, n]), ...SIDED[part].map((n) => [n, n + s])].map(([n, bone]) => {
    const d = tube(...SEGMENTS[n], 0, 0)(...q) / 0.05;
    return [bone, 1 / (d + 0.25) ** 8];
  });
  const total = w.reduce((a, b) => a + b[1], 0);
  return w.map(([n, v]) => [n, v / total]).sort((a, b) => b[1] - a[1]).slice(0, 4).filter((v) => v[1] > 0.01);
}

/* ---------- ghép và ghi tệp ---------- */
const PARTS = [
  ["head", 1, head, [[-0.16, 1.59, -0.15], [0.16, 1.9, 0.17]], 0.017],
  ["torso", 0, torso, [[-0.26, 0.9, -0.07], [0.26, 1.67, 0.07]], 0.015],
  ["arm", 0, arm, [[-0.84, 1.4, -0.06], [0.84, 1.52, 0.06]], 0.0155],
  ["leg", 0, leg, [[-0.17, 0.02, -0.09], [0.17, 1.03, 0.08]], 0.0165],
  ["hand", 0, hand, [[-0.96, 1.4, -0.07], [-0.7, 1.52, 0.11]], 0.0105],
  ["hand", 0, hand, [[0.7, 1.4, -0.07], [0.96, 1.52, 0.11]], 0.0105],
  ["shoe", 2, shoe, [[-0.18, -0.03, -0.13], [0.18, 0.18, 0.21]], 0.0145],
];
const out = { pos: [], normal: [], bone: [], weight: [], layer: [], index: [] };
for (const [part, layer, shape, box, h] of PARTS) {
  const { points, tris } = surface(shape, box, h);
  const base = out.layer.length;
  for (const raw of points) {
    const [p, n] = refine(shape, raw);
    out.pos.push(...p.map((v) => Math.round(v * 4000)));
    out.normal.push(...n.map((v) => Math.round(v * 127)));
    out.layer.push(layer);
    const w = weights(part, p);
    const bytes = [0, 1, 2, 3].map((i) => Math.round((w[i]?.[1] ?? 0) * 255));
    bytes[0] += 255 - bytes.reduce((a, b) => a + b);
    out.bone.push(...[0, 1, 2, 3].map((i) => (w[i] ? index[w[i][0]] : 0)));
    out.weight.push(...bytes);
  }
  out.index.push(...tris.map((i) => i + base));
}
/** Lưu theo cột, dạng hiệu số, để nén gzip được nhiều hơn. */
const columns = (a, size) => {
  const r = [];
  for (let c = 0; c < size; c++) for (let i = c; i < a.length; i += size) r.push(a[i] - (i >= size ? a[i - size] : 0));
  return r;
};
const count = out.layer.length;
const file = Buffer.concat(
  [
    Uint32Array.of(count, out.index.length),
    Int16Array.from(columns(out.pos, 3)),
    Uint16Array.from(columns(out.index, 1)),
    Int8Array.from(columns(out.normal, 3)),
    Uint8Array.from(columns(out.bone, 4)),
    Uint8Array.from(columns(out.weight, 4)),
    Uint8Array.from(out.layer),
  ].map((a) => Buffer.from(a.buffer)),
);
const gz = gzipSync(file, { level: 9 });
writeFileSync(new URL("../public/training/3d/athlete.bin.gz", import.meta.url), gz);
console.log(`${count} đỉnh, ${out.index.length / 3} tam giác, ${Math.round(gz.length / 1024)} KB`);
