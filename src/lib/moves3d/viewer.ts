import {
  ballMesh,
  coneMesh,
  floorMesh,
  hoopMesh,
  netMesh,
  wallMesh,
  type Mesh,
} from "./geometry";
import { DEG, Q, V, type Vec3 } from "./math";
import type { Focus, Move } from "./move";
import { BONE_INDEX, BONES } from "./rig";
import type { Frame } from "./scene";
import { solve } from "./solve";

/**
 * Bộ dựng hình WebGL2 cho động tác bóng rổ, không dùng thư viện ngoài.
 * Người que là một lưới tĩnh, shader uốn theo khung xương (dual quaternion).
 */

const NB = BONES.length;

const FOCUS: Record<Focus, string[]> = {
  legs: ["thighL", "shinL", "thighR", "shinR"],
  legL: ["thighL", "shinL"],
  legR: ["thighR", "shinR"],
  feet: ["footL", "toesL", "footR", "toesR"],
  handR: ["handR", "fingersR", "tipsR"],
  handL: ["handL", "fingersL", "tipsL"],
  hands: ["handR", "fingersR", "tipsR", "handL", "fingersL", "tipsL"],
  armR: ["forearmR", "wristR", "handR", "fingersR", "tipsR"],
  armL: ["forearmL", "wristL", "handL", "fingersL", "tipsL"],
  arms: ["upperArmR", "forearmR", "wristR", "handR", "fingersR", "tipsR", "upperArmL", "forearmL", "wristL", "handL", "fingersL", "tipsL"],
  body: ["pelvis", "spine", "chest"],
  head: ["neck", "head"],
};

/* ---------- ma trận 4x4, xếp theo cột ---------- */
type Mat = Float32Array;
function mul(a: Mat, b: Mat): Mat {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    }
  }
  return o;
}
function perspective(fov: number, aspect: number, near: number, far: number): Mat {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([
    t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0,
  ]);
}
const ortho = (s: number, near: number, far: number): Mat =>
  new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);
function lookAt(eye: Vec3, at: Vec3, up: Vec3): Mat {
  const z = V.norm(V.sub(eye, at));
  const x = V.norm(V.cross(up, z));
  const y = V.cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, eye), -V.dot(y, eye), -V.dot(z, eye), 1,
  ]);
}
const place = (x: number, y: number, z: number): Mat =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);

/* ---------- shader ---------- */
const SKIN = `
uniform vec4 uBones[${NB * 2}];
in vec4 aBone, aWeight;
void skin(inout vec3 p, inout vec3 n) {
  vec4 r = vec4(0), d = vec4(0), first = uBones[int(aBone.x) * 2];
  for (int k = 0; k < 4; k++) {
    int b = int(aBone[k]) * 2;
    float w = aWeight[k];
    vec4 q = uBones[b];
    if (dot(q, first) < 0.) w = -w;
    r += q * w;
    d += uBones[b + 1] * w;
  }
  float l = length(r);
  r /= l;
  d /= l;
  p += 2. * cross(r.xyz, cross(r.xyz, p) + r.w * p);
  p += 2. * (r.w * d.xyz - d.w * r.xyz + cross(r.xyz, d.xyz));
  n += 2. * cross(r.xyz, cross(r.xyz, n) + r.w * n);
}`;

const vertex = (body: boolean) => `#version 300 es
precision highp float;
in vec3 aPos, aNormal;
${body ? `in float aLayer; uniform float uFocus[${NB}];${SKIN}` : "in vec3 aColor; uniform mat4 uModel; uniform float uSwish;"}
uniform mat4 uView, uSunView;
out vec3 vPos, vNormal, vRest, vColor;
out vec4 vSun;
out float vFocus;
flat out float vLayer;
void main() {
  vec3 p = aPos, n = aNormal;
  vRest = aPos;
  vFocus = 0.;
  ${
    body
      ? `skin(p, n);
  vLayer = aLayer;
  vColor = vec3(0);
  for (int k = 0; k < 4; k++) vFocus += uFocus[int(aBone[k])] * aWeight[k];`
      : `vLayer = 0.;
  vColor = aColor;
  p = (uModel * vec4(p, 1)).xyz;
  n = mat3(uModel) * n;
  if (uSwish != 0.) {
    float k = clamp((3.04 - p.y) / .4, 0., 1.);
    p.y += uSwish * k * .16;
    p.xz += normalize(n.xz + 1e-4) * uSwish * k * .03;
  }`
  }
  vPos = p;
  vNormal = n;
  vSun = uSunView * vec4(p, 1);
  gl_Position = uView * vec4(p, 1);
}`;

// uKind: 0 vật thể, 1 người que, 2 bóng, 3 sàn
const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vPos, vNormal, vRest, vColor;
in vec4 vSun;
in float vFocus;
flat in float vLayer;
uniform sampler2DShadow uShadow;
uniform vec3 uEye, uSun, uInk, uAccent, uSky, uCourt;
uniform int uKind;
out vec4 color;
float shadow() {
  vec3 q = vSun.xyz / vSun.w * .5 + .5;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.;
  float s = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    s += texture(uShadow, vec3(q.xy + vec2(i, j) * 1.3 / 1024., q.z - .0022));
  return s / 9.;
}
float ellipse(vec2 p, vec2 c, vec2 r) {
  float d = length((p - c) / r) - 1.;
  float w = fwidth(d);
  return 1. - smoothstep(-w, w, d);
}
float line(float d, float w) {
  float a = fwidth(d);
  return 1. - smoothstep(w - a, w + a, abs(d));
}
void main() {
  vec3 N = normalize(vNormal), E = normalize(uEye - vPos), c = vColor;
  float gloss = .12, power = 24.;
  if (uKind == 1) {
    // Lớp 0 thân, 1 đầu, 2 giày
    c = vLayer > 1.5 ? uAccent : uInk;
    gloss = .1;
    power = 18.;
    if (vLayer > 1.5 && vRest.y < .03) c = vec3(.97);
    if (vLayer > .5 && vLayer < 1.5) {
      c = mix(c, uAccent, line(vRest.y - 1.808, .017));
      if (vRest.z > .03) {
        float eyes = ellipse(vec2(abs(vRest.x), vRest.y), vec2(.043, 1.757), vec2(.0135, .0195));
        float smile = line(length(vRest.xy - vec2(0., 1.742)) - .056, .0062) * step(vRest.y, 1.722);
        smile = max(smile, ellipse(vec2(abs(vRest.x), vRest.y), vec2(.0526, 1.7225), vec2(.0062)));
        c = mix(c, vec3(1), max(eyes, smile));
      }
    }
  } else if (uKind == 2) {
    vec3 q = normalize(vRest);
    float s = line(q.x, .028) + line(q.y, .028) + line(length(vec2(q.y, abs(q.x) - 1.02)) - .62, .028);
    c = mix(vec3(.86, .38, .11), vec3(.13, .08, .06), clamp(s, 0., 1.));
    gloss = .16;
  } else if (uKind == 3) {
    vec2 p = vPos.xz;
    float plank = floor(p.x / .14);
    float r = fract(sin(plank * 91.7 + floor((p.y + plank * .37) / 1.1) * 17.3) * 4375.5);
    c = mix(vec3(.80, .69, .55), vec3(.755, .64, .50), r);
    // Vạch sân: vạch cuối sân cách tâm rổ 1,575 m, khu hình thang 4,9 x 5,8 m
    vec2 h = p - uCourt.xy;
    float base = 1.575;
    float inside = step(abs(h.x), 2.45) * step(base - 5.8, h.y) * step(h.y, base);
    float k = line(h.y - base, .025) + line(abs(h.x) - 2.45, .025) * step(h.y, base) * step(base - 5.8, h.y)
      + line(h.y - base + 5.8, .025) * step(abs(h.x), 2.45) + line(length(h) - 1.25, .025) * step(h.y, .375);
    c = mix(c, vec3(.42, .50, .56) * (.95 + .08 * r), inside * .88 * uCourt.z);
    c = mix(c, vec3(.98), clamp(k, 0., 1.) * uCourt.z);
    gloss = .06;
  }
  float lit = smoothstep(0., .55, max(dot(N, uSun), 0.)) * shadow();
  vec3 sky = mix(vec3(.50, .42, .38), vec3(.72, .76, .84), N.y * .5 + .5);
  vec3 o = c * (sky * .86 + vec3(1., .95, .87) * lit * .66);
  o += pow(max(dot(N, normalize(uSun + E)), 0.), power) * gloss * lit;
  float edge = 1. - max(dot(N, E), 0.);
  if (uKind != 3) o += pow(edge, 3.5) * .16 * vec3(1., .96, .9);
  float f = clamp(vFocus, 0., 1.);
  o = mix(o, vec3(.06, .62, 1.), f * (.34 + .55 * pow(edge, 1.4)));
  if (uKind == 3) o = mix(uSky, o, 1. - smoothstep(2.8, 5., length(vPos.xz - uCourt.xy * .5)));
  color = vec4(o, 1);
}`;

const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;

const ATTRIBUTES = ["aPos", "aNormal", "aLayer", "aBone", "aWeight", "aColor"];

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Drawable = { vao: WebGLVertexArrayObject; count: number };

export type View = { eye: Vec3; at: Vec3; focus: Focus[]; focusAlpha: number };
export type Viewer = {
  draw: (move: Move, frame: Frame, view: View) => void;
  dispose: () => void;
};

const SKY: Vec3 = [0.918, 0.91, 0.886];
const SUN = V.norm([-0.62, 1.25, 0.42]);
const TEAM: { ink: Vec3; accent: Vec3 }[] = [
  { ink: [0.2, 0.21, 0.25], accent: [0.88, 0.33, 0.1] },
  { ink: [0.52, 0.58, 0.66], accent: [0.3, 0.36, 0.45] },
];

/** Trả về null nếu máy không có WebGL2. */
export function createViewer(canvas: HTMLCanvasElement, data: ArrayBuffer): Viewer | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return null;

  function program(vs: string, fs: string): Program {
    const p = gl!.createProgram();
    for (const [type, src] of [[gl!.VERTEX_SHADER, vs], [gl!.FRAGMENT_SHADER, fs]] as const) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      gl!.attachShader(p, s);
    }
    ATTRIBUTES.forEach((n, i) => gl!.bindAttribLocation(p, i, n));
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) {
      throw new Error(gl!.getProgramInfoLog(p) || "Không biên dịch được shader");
    }
    const u: Program["u"] = {};
    const n = gl!.getProgramParameter(p, gl!.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl!.getActiveUniform(p, i)!.name;
      u[name.replace("[0]", "")] = gl!.getUniformLocation(p, name);
    }
    return { p, u };
  }
  const bodyProgram = program(vertex(true), FRAGMENT);
  const propProgram = program(vertex(false), FRAGMENT);
  const bodyShadow = program(vertex(true), SHADOW_FRAGMENT);
  const propShadow = program(vertex(false), SHADOW_FRAGMENT);

  function attribute(name: string, values: BufferSource, size: number, type: number, normalize = false) {
    const i = ATTRIBUTES.indexOf(name);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, values, gl!.STATIC_DRAW);
    gl!.enableVertexAttribArray(i);
    gl!.vertexAttribPointer(i, size, type, normalize, 0, 0);
  }
  function drawable(indices: Uint16Array<ArrayBuffer>, attributes: () => void): Drawable {
    const vao = gl!.createVertexArray();
    gl!.bindVertexArray(vao);
    attributes();
    gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, indices, gl!.STATIC_DRAW);
    gl!.bindVertexArray(null);
    return { vao, count: indices.length };
  }
  const solid = (m: Mesh) =>
    drawable(new Uint16Array(m.i), () => {
      attribute("aPos", new Float32Array(m.p), 3, gl.FLOAT);
      attribute("aNormal", new Float32Array(m.n), 3, gl.FLOAT);
      attribute("aColor", new Float32Array(m.c), 3, gl.FLOAT);
    });

  const athlete = readAthlete(data);
  const body = drawable(athlete.indices, () => {
    attribute("aPos", athlete.positions, 3, gl.FLOAT);
    attribute("aNormal", athlete.normals, 3, gl.BYTE, true);
    attribute("aLayer", athlete.layers, 1, gl.UNSIGNED_BYTE);
    attribute("aBone", athlete.bones, 4, gl.UNSIGNED_BYTE);
    attribute("aWeight", athlete.weights, 4, gl.UNSIGNED_BYTE, true);
  });
  const hoop = solid(hoopMesh());
  const net = solid(netMesh());
  const ball = solid(ballMesh());
  const cone = solid(coneMesh());
  const wall = solid(wallMesh());
  const floor = solid(floorMesh());

  const SHADOW = 1024;
  const shadowMap = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const shadowBuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.drawBuffers([gl.NONE]);

  function draw(move: Move, frame: Frame, view: View) {
    if (!gl) return;
    const { width, height } = canvas;
    const pelvis = frame.poses[0].pelvis;
    const rim = move.rim;
    // Vùng đổ bóng bao cả người lẫn rổ.
    const mid: Vec3 = rim
      ? [(pelvis[0] + rim[0]) / 2, 1.6, (pelvis[2] + rim[1]) / 2]
      : [pelvis[0], 1, pelvis[2]];
    const sunView = mul(
      ortho(rim ? 2.5 + Math.hypot(pelvis[0] - rim[0], pelvis[2] - rim[1]) * 0.25 : 2.4, 0.1, 14),
      lookAt(V.add(mid, V.mul(SUN, 7)), mid, [0, 0, 1]),
    );
    const camera = mul(perspective(30 * DEG, width / height, 0.1, 40), lookAt(view.eye, view.at, [0, 1, 0]));

    const bones = frame.poses.map((p) => solve(p).dq);
    const focus = new Float32Array(NB);
    for (const f of view.focus) for (const b of FOCUS[f]) focus[BONE_INDEX[b]] = view.focusAlpha;
    const none = new Float32Array(NB);
    let ballModel: Mat | null = null;
    if (frame.ball) {
      const q = Q.axis([1, 0, 0], frame.spin);
      ballModel = new Float32Array([
        ...Q.rot(q, [1, 0, 0]), 0, ...Q.rot(q, [0, 1, 0]), 0, ...Q.rot(q, [0, 0, 1]), 0, ...frame.ball, 1,
      ]);
    }

    const pass = (forBody: Program, forProps: Program, matrix: Mat, shadow: boolean) => {
      const common = (p: Program) => {
        gl.useProgram(p.p);
        gl.uniformMatrix4fv(p.u.uView, false, matrix);
        if (shadow) return;
        gl.uniformMatrix4fv(p.u.uSunView, false, sunView);
        gl.uniform3fv(p.u.uEye, view.eye);
        gl.uniform3fv(p.u.uSun, SUN);
        gl.uniform3fv(p.u.uSky, SKY);
        gl.uniform3f(p.u.uCourt, rim?.[0] ?? 0, rim?.[1] ?? 0, rim ? 1 : 0);
        gl.uniform1i(p.u.uShadow, 0);
      };
      common(forBody);
      gl.bindVertexArray(body.vao);
      bones.forEach((dq, i) => {
        gl.uniform4fv(forBody.u.uBones, dq);
        if (!shadow) {
          gl.uniform1i(forBody.u.uKind, 1);
          gl.uniform3fv(forBody.u.uInk, TEAM[i].ink);
          gl.uniform3fv(forBody.u.uAccent, TEAM[i].accent);
          gl.uniform1fv(forBody.u.uFocus, i ? none : focus);
        }
        gl.drawElements(gl.TRIANGLES, body.count, gl.UNSIGNED_SHORT, 0);
      });
      common(forProps);
      const prop = (d: Drawable, model: Mat, kind = 0, swish = 0) => {
        gl.uniformMatrix4fv(forProps.u.uModel, false, model);
        gl.uniform1f(forProps.u.uSwish, swish);
        if (!shadow) gl.uniform1i(forProps.u.uKind, kind);
        gl.bindVertexArray(d.vao);
        gl.drawElements(gl.TRIANGLES, d.count, gl.UNSIGNED_SHORT, 0);
      };
      if (ballModel) prop(ball, ballModel, 2);
      if (rim) {
        prop(hoop, place(rim[0], 0, rim[1]));
        prop(net, place(rim[0], 0, rim[1]), 0, frame.swish);
      }
      for (const p of move.props ?? []) {
        if (p.kind === "cone") prop(cone, place(p.x, 0, p.z));
        else prop(wall, place(0, 0, p.z));
      }
      if (!shadow) prop(floor, place(rim?.[0] ?? 0, 0, (rim?.[1] ?? 0) / 2), 3);
    };

    gl.enable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    pass(bodyShadow, propShadow, sunView, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, shadowMap);
    gl.viewport(0, 0, width, height);
    gl.clearColor(...SKY, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    pass(bodyProgram, propProgram, camera, false);
  }

  return {
    draw,
    // Điện thoại chỉ cho vài khung WebGL cùng lúc nên phải trả lại khi đóng.
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Đọc tệp lưới do scripts/bake-athlete.mjs ghi: từng cột một, dạng hiệu số với phần tử trước. */
function readAthlete(data: ArrayBuffer) {
  const head = new DataView(data);
  const count = head.getUint32(0, true);
  const indexCount = head.getUint32(4, true);
  let at = 8;
  function columns<T extends Int16Array | Int8Array | Uint8Array>(raw: T, out: T, size: number): T {
    at += raw.byteLength;
    for (let c = 0; c < size; c++) {
      for (let i = 0, last = 0; i < count; i++) {
        out[i * size + c] = last + raw[c * count + i];
        last = out[i * size + c];
      }
    }
    return out;
  }
  const mm = columns(new Int16Array(data.slice(at, at + count * 6)), new Int16Array(count * 3), 3);
  const indices = new Uint16Array(data.slice(at, at + indexCount * 2));
  at += indexCount * 2;
  for (let i = 1; i < indexCount; i++) indices[i] += indices[i - 1];
  const normals = columns(new Int8Array(data.slice(at, at + count * 3)), new Int8Array(count * 3), 3);
  const bones = columns(new Uint8Array(data.slice(at, at + count * 4)), new Uint8Array(count * 4), 4);
  const weights = columns(new Uint8Array(data.slice(at, at + count * 4)), new Uint8Array(count * 4), 4);
  const layers = new Uint8Array(data.slice(at, at + count));
  return { positions: Float32Array.from(mm, (v) => v / 4000), indices, normals, bones, weights, layers };
}
