import { V, type Vec3 } from "./math";
import { BALL_R, BOARD_Z, RIM_R, RIM_Y } from "./scene";

/** Lưới tam giác có màu theo đỉnh. */
export type Mesh = { p: number[]; n: number[]; c: number[]; i: number[] };
const mesh = (): Mesh => ({ p: [], n: [], c: [], i: [] });

function push(g: Mesh, p: number[], n: number[], i: number[], c: Vec3) {
  const o = g.p.length / 3;
  g.p.push(...p);
  g.n.push(...n);
  for (let k = 0; k < p.length / 3; k++) g.c.push(...c);
  for (const v of i) g.i.push(v + o);
}

function box(g: Mesh, c: Vec3, h: Vec3, color: Vec3) {
  const p: number[] = [];
  const n: number[] = [];
  const i: number[] = [];
  for (let a = 0; a < 3; a++) {
    for (const s of [-1, 1]) {
      const u = (a + 1) % 3;
      const v = (a + 2) % 3;
      const o = p.length / 3;
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const q = [0, 0, 0];
        const m = [0, 0, 0];
        q[a] = c[a] + s * h[a];
        q[u] = c[u] + x * h[u];
        q[v] = c[v] + y * h[v];
        m[a] = s;
        p.push(...q);
        n.push(...m);
      }
      i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
  }
  push(g, p, n, i, color);
}

/** Ống tròn chạy theo các điểm; `r` có thể đổi dần. */
function tube(g: Mesh, pts: Vec3[], r: (i: number) => number, seg: number, color: Vec3, closed = false) {
  const p: number[] = [];
  const n: number[] = [];
  const idx: number[] = [];
  const m = pts.length;
  for (let i = 0; i < m; i++) {
    const a = pts[closed ? (i - 1 + m) % m : Math.max(0, i - 1)];
    const b = pts[closed ? (i + 1) % m : Math.min(m - 1, i + 1)];
    const d = V.norm(V.sub(b, a));
    const u = V.norm(V.cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const w = V.cross(d, u);
    for (let j = 0; j < seg; j++) {
      const t = (j / seg) * 2 * Math.PI;
      const q = V.add(V.mul(u, Math.cos(t)), V.mul(w, Math.sin(t)));
      p.push(...V.add(pts[i], V.mul(q, r(i))));
      n.push(...q);
    }
  }
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * seg + j;
      const b = i * seg + ((j + 1) % seg);
      const c = ((i + 1) % m) * seg + j;
      const d = ((i + 1) % m) * seg + ((j + 1) % seg);
      idx.push(a, b, d, a, d, c);
    }
  }
  push(g, p, n, idx, color);
}

const WHITE: Vec3 = [0.96, 0.97, 0.98];
const ORANGE: Vec3 = [0.86, 0.27, 0.08];
const DARK: Vec3 = [0.2, 0.2, 0.22];

/** Bảng, vành và cột, tâm vành ở gốc toạ độ x, z. */
export function hoopMesh(): Mesh {
  const g = mesh();
  const z = BOARD_Z;
  box(g, [0, 3.43, z + 0.02], [0.9, 0.525, 0.018], WHITE);
  const frame = (cy: number, hx: number, hy: number) => {
    for (const s of [-1, 1]) {
      box(g, [s * (hx - 0.022), cy, z - 0.0005], [0.022, hy, 0.004], ORANGE);
      box(g, [0, cy + s * (hy - 0.022), z - 0.0005], [hx, 0.022, 0.004], ORANGE);
    }
  };
  frame(3.43, 0.9, 0.525);
  frame(3.285, 0.295, 0.225);
  const ring = Array.from({ length: 40 }, (_, i): Vec3 => {
    const t = (i / 20) * Math.PI;
    return [Math.cos(t) * RIM_R, RIM_Y, Math.sin(t) * RIM_R];
  });
  tube(g, ring, () => 0.0105, 7, ORANGE, true);
  box(g, [0, RIM_Y - 0.02, z - 0.075], [0.06, 0.03, 0.075], ORANGE);
  tube(g, [[0, 3.3, z + 0.04], [0, 3.2, z + 0.55], [0, 2.9, z + 0.95]], () => 0.055, 10, DARK);
  tube(g, [[0, 2.95, z + 0.95], [0, 0, z + 0.95]], () => 0.075, 12, DARK);
  return g;
}

export function netMesh(): Mesh {
  const g = mesh();
  const n = 12;
  const rows = 5;
  const at = (i: number, r: number): Vec3 => {
    const t = ((i + (r % 2) * 0.5) / n) * 2 * Math.PI;
    const k = r / rows;
    const R = RIM_R * (1 - 0.42 * Math.sin(k * 1.5));
    return [Math.cos(t) * R, RIM_Y - 0.01 - k * 0.4, Math.sin(t) * R];
  };
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < n; i++) {
      for (const d of [0, -1]) tube(g, [at(i, r), at(i + (r % 2) + d, r + 1)], () => 0.0042, 4, [1, 1, 1]);
    }
  }
  return g;
}

export function ballMesh(): Mesh {
  const p: number[] = [];
  const n: number[] = [];
  const idx: number[] = [];
  const a = 28;
  const b = 18;
  for (let j = 0; j <= b; j++) {
    for (let i = 0; i <= a; i++) {
      const t = (j / b) * Math.PI;
      const f = (i / a) * 2 * Math.PI;
      const q: Vec3 = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)];
      n.push(...q);
      p.push(...V.mul(q, BALL_R));
    }
  }
  for (let j = 0; j < b; j++) {
    for (let i = 0; i < a; i++) {
      const o = j * (a + 1) + i;
      idx.push(o, o + 1, o + a + 2, o, o + a + 2, o + a + 1);
    }
  }
  const g = mesh();
  push(g, p, n, idx, [0.85, 0.36, 0.1]);
  return g;
}

export function coneMesh(): Mesh {
  const g = mesh();
  const pts: Vec3[] = [[0, 0.02, 0], [0, 0.12, 0], [0, 0.2, 0], [0, 0.3, 0]];
  tube(g, pts, (i) => 0.105 - i * 0.028, 18, [0.95, 0.62, 0.1]);
  box(g, [0, 0.012, 0], [0.14, 0.012, 0.14], [0.95, 0.62, 0.1]);
  return g;
}

/** Bức tường có ô đánh dấu ngang ngực. */
export function wallMesh(): Mesh {
  const g = mesh();
  box(g, [0, 1.3, 0.05], [1.7, 1.3, 0.05], [0.8, 0.77, 0.72]);
  for (const s of [-1, 1]) {
    box(g, [s * 0.2, 1.3, -0.001], [0.015, 0.215, 0.003], ORANGE);
    box(g, [0, 1.3 + s * 0.2, -0.001], [0.215, 0.015, 0.003], ORANGE);
  }
  return g;
}

export function floorMesh(): Mesh {
  const g = mesh();
  push(g, [-9, 0, -9, -9, 0, 9, 9, 0, 9, 9, 0, -9], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3], [1, 1, 1]);
  return g;
}
