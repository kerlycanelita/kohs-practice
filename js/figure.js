/**
 * The players, in three dimensions, in their own skins: each canvas asked for here shows one, breathing, looking at the
 * pointer, standing as they chose to stand before a game. One WebGL context draws them all, only those in sight.
 */
import SPRITES from './sprites.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const TEXTURES = 'https://textures.minecraft.net/texture/';

// ---------------------------------------------------------------------------------------------- matrices

const I = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
const move = (x, y, z) => (((o) => ((o[12] = x), (o[13] = y), (o[14] = z), o))(I()));
function turn(x, y, z) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  const X = I(); X[5] = a; X[6] = b; X[9] = -b; X[10] = a;
  const Y = I(); Y[0] = c; Y[2] = -d; Y[8] = d; Y[10] = c;
  const Z = I(); Z[0] = e; Z[1] = f; Z[4] = -f; Z[5] = e;
  return mul(Z, mul(Y, X));
}
function lens(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = (2 * far * near) / (near - far);
  return o;
}

// ---------------------------------------------------------------------------------------------- the body

/** Each part: where it turns, its box from there, where its skin is and where its second layer is. */
const PARTS = {
  head: { at: [0, 24, 0], from: [-4, 0, -4], size: [8, 8, 8], uv: [0, 0], over: [32, 0], puff: 0.5 },
  body: { at: [0, 24, 0], from: [-4, -12, -2], size: [8, 12, 4], uv: [16, 16], over: [16, 32], puff: 0.28 },
  rarm: { at: [-5, 22, 0], from: [-3, -10, -2], size: [4, 12, 4], uv: [40, 16], over: [40, 32], puff: 0.28 },
  larm: { at: [5, 22, 0], from: [-1, -10, -2], size: [4, 12, 4], uv: [32, 48], over: [48, 48], puff: 0.28 },
  rarmS: { at: [-5, 21.5, 0], from: [-2, -10, -2], size: [3, 12, 4], uv: [40, 16], over: [40, 32], puff: 0.28 },
  larmS: { at: [5, 21.5, 0], from: [-1, -10, -2], size: [3, 12, 4], uv: [32, 48], over: [48, 48], puff: 0.28 },
  rleg: { at: [-1.95, 12, 0], from: [-2, -12, -2], size: [4, 12, 4], uv: [0, 16], over: [0, 32], puff: 0.26 },
  lleg: { at: [1.95, 12, 0], from: [-2, -12, -2], size: [4, 12, 4], uv: [16, 48], over: [0, 48], puff: 0.26 },
};

/** Six faces of a box with their piece of the skin: position, uv, normal, colour (white). */
function box(out, [x, y, z], [w, h, d], [u, v], puff) {
  const [x0, y0, z0, x1, y1, z1] = [x - puff, y - puff, z - puff, x + w + puff, y + h + puff, z + d + puff];
  const face = (a, b, c, e, [tu, tv, tw, th], n) => {
    const s = 1 / 64;
    const m = 0.012;
    const q = [[a, tu + m, tv + m], [b, tu + m, tv + th - m], [c, tu + tw - m, tv + th - m], [a, tu + m, tv + m], [c, tu + tw - m, tv + th - m], [e, tu + tw - m, tv + m]];
    for (const [p, pu, pv] of q) out.push(...p, pu * s, pv * s, ...n, 1, 1, 1, 1);
  };
  face([x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [u + d, v + d, w, h], [0, 0, 1]);
  face([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [u, v + d, d, h], [-1, 0, 0]);
  face([x1, y1, z1], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [u + d + w, v + d, d, h], [1, 0, 0]);
  face([x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [u + 2 * d + w, v + d, w, h], [0, 0, -1]);
  face([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [u + d, v, w, d], [0, 1, 0]);
  face([x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [u + d + w, v, w, d], [0, -1, 0]);
}

/** One pixel of an item as a little square, facing n. Its place in the picture goes along, for the glint. */
function square(out, q, n, c) {
  for (const i of [0, 1, 2, 0, 2, 3]) out.push(...q[i], q[i][0] / 16, q[i][1] / 16, ...n, ...c, 1);
}
const ink = ({ p, r }) => (x, y) => {
  const l = r[y]?.[x] ?? '.';
  if (l === '.') return null;
  const h = p[l.charCodeAt(0) - 48];
  return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
};

/** An item as the game builds it from its picture: one unit thick, with a side wherever a pixel ends. */
function slab(name) {
  const at = ink(SPRITES[name]);
  const N = SPRITES[name].r.length;
  const u = 16 / N;
  const [f, b] = [8.5, 7.5];
  const out = [];
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const c = at(i, j);
      if (!c) continue;
      const [x, X, y, Y] = [i * u, (i + 1) * u, (N - 1 - j) * u, (N - j) * u];
      square(out, [[x, Y, f], [x, y, f], [X, y, f], [X, Y, f]], [0, 0, 1], c);
      square(out, [[X, Y, b], [X, y, b], [x, y, b], [x, Y, b]], [0, 0, -1], c);
      if (!at(i - 1, j)) square(out, [[x, Y, b], [x, y, b], [x, y, f], [x, Y, f]], [-1, 0, 0], c);
      if (!at(i + 1, j)) square(out, [[X, Y, f], [X, y, f], [X, y, b], [X, Y, b]], [1, 0, 0], c);
      if (!at(i, j - 1)) square(out, [[x, Y, b], [x, Y, f], [X, Y, f], [X, Y, b]], [0, 1, 0], c);
      if (!at(i, j + 1)) square(out, [[x, y, f], [x, y, b], [X, y, b], [X, y, f]], [0, -1, 0], c);
    }
  }
  return new Float32Array(out);
}

/** The trident is a model of its own: its five boxes, each pixel of its picture where the game puts it. */
function trident() {
  const at = ink(SPRITES.trident);
  const out = [];
  for (const [tu, tv, x, y, z, w, h, d] of [[0, 6, -0.5, 2, -0.5, 1, 25, 1], [4, 0, -1.5, 0, -0.5, 3, 2, 1], [4, 3, -2.5, -3, -0.5, 1, 4, 1], [0, 0, -0.5, -4, -0.5, 1, 4, 1], [4, 3, 1.5, -3, -0.5, 1, 4, 1]]) {
    const side = (o, a, b, n, [u, v, W, H]) => {
      for (let j = 0; j < H; j++) {
        for (let i = 0; i < W; i++) {
          const c = at(u + i, v + j);
          const P = (s, t) => o.map((k, m) => k + a[m] * s + b[m] * t);
          if (c) square(out, [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], n, c);
        }
      }
    };
    side([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, -1], [tu + d, tv + d, w, h]);
    side([x + w, y, z + d], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [tu + 2 * d + w, tv + d, w, h]);
    side([x, y, z + d], [0, 0, -1], [0, 1, 0], [-1, 0, 0], [tu, tv + d, d, h]);
    side([x + w, y, z], [0, 0, 1], [0, 1, 0], [1, 0, 0], [tu + d + w, tv + d, d, h]);
    side([x, y, z + d], [1, 0, 0], [0, 0, -1], [0, -1, 0], [tu + d, tv, w, d]);
    side([x, y + h, z + d], [1, 0, 0], [0, 0, -1], [0, 1, 0], [tu + d + w, tv, w, d]);
  }
  return new Float32Array(out);
}

/** How the game turns each thing in a hand (third person): turn in degrees, shift, size; and which of them glint. */
const deg = Math.PI / 180;
const held = ([x, y, z], [a, b, c], [u, v, w]) => mul(move(a, b, c), mul(turn(x * deg, 0, 0), mul(turn(0, y * deg, 0), mul(turn(0, 0, z * deg), mul(grow(u, v, w), move(-8, -8, -8))))));
const grow = (x, y, z) => (((o) => ((o[0] = x), (o[5] = y), (o[10] = z), o))(I()));
const SWORD = [[0, -90, 55], [0, 4, 0.5], [0.85, 0.85, 0.85]];
const THING = [[0, 0, 0], [0, 3, 1], [0.55, 0.55, 0.55]];
const HELD = {
  netherite_sword: { how: SWORD, glint: 1 }, diamond_sword: { how: SWORD, glint: 1 }, totem: { how: THING }, golden_apple: { how: THING }, end_crystal: { how: THING, glint: 1 },
  bow: { how: [[-80, 260, -40], [-1, -2, 2.5], [0.9, 0.9, 0.9]], left: [[-80, 280, -40], [1, -2, 2.5], [0.9, 0.9, 0.9]], glint: 1 },
  spear: { how: [[5, 270, -40], [0, 2, 2], [1.7, 1.7, 0.85]], glint: 1 },
  trident: { how: [[0, 90, 180], [8, -17, 9], [1, 1, 1]], flip: true, glint: 1 },
};
function grip(name, left) {
  const t = HELD[name];
  const m = mul(turn(Math.PI / 2, 0, 0), mul(turn(0, Math.PI, 0), mul(move(left ? -1 : 1, 2, -10), held(...((left && t.left) || t.how)))));
  return t.flip ? mul(m, grow(1, -1, -1)) : m;
}

// ---------------------------------------------------------------------------------------------- how they stand

const S = Math.sin;
const REST = { y: 0, yaw: 0, lean: [0, 0, 0], head: [0, 0, 0], rarm: [0, 0, -0.07], larm: [0, 0, 0.07], rleg: [0, 0, -0.02], lleg: [0, 0, 0.02] };
/** A pose at a moment. Turning a limb by −x brings it forward. `item`: what the right hand holds (or the left: `left`). */
const POSES = {
  idle: (t) => ({ ...REST, lean: [0.012 * S(t * 1.7), 0, 0], rarm: [0.05 * S(t * 1.1), 0, -0.09 - 0.025 * S(t * 1.7)], larm: [-0.05 * S(t * 1.1), 0, 0.09 + 0.025 * S(t * 1.7)] }),
  guard: (t) => ({ ...REST, yaw: -0.16, lean: [0.06, 0, 0], y: -0.4 + 0.25 * S(t * 2.1), rarm: [-1.2 + 0.05 * S(t * 2.1), -0.5, 0], larm: [-0.8 + 0.05 * S(t * 2.1 + 0.6), 0.55, 0], rleg: [0.24, 0, -0.05], lleg: [-0.28, 0, 0.05], item: 'netherite_sword' }),
  archer: (t) => ({ ...REST, yaw: -0.75, lean: [0, 0, 0.02], head: [0, 0.6, 0], larm: [-1.52 + 0.015 * S(t * 3), 0.05, 0], rarm: [-1.5, 0.62 + 0.04 * S(t * 1.4), 0], rleg: [0.16, 0, -0.06], lleg: [-0.2, 0, 0.06], item: 'bow', left: true }),
  spear: (t) => ({ ...REST, yaw: -0.85, lean: [0.05, 0, 0], head: [0.05, 0.7, 0], rarm: [-0.95 + 0.05 * S(t * 2), -0.2, 0], larm: [-1.1 + 0.05 * S(t * 2), 0.45, 0], rleg: [0.36, 0, -0.04], lleg: [-0.4, 0, 0.04], item: 'spear', tilt: 0.4 }),
  storm: (t) => ({ ...REST, yaw: 0.12, y: 0.5 + 0.5 * S(t * 1.5), lean: [-0.06, 0, 0], head: [-0.12, 0, 0], rarm: [-3.02, 0, -0.12 + 0.03 * S(t * 2.2)], larm: [-0.1, 0, 0.42 + 0.04 * S(t * 2.2)], rleg: [0.08, 0, -0.06], lleg: [-0.06, 0, 0.08], item: 'trident', tilt: -1.6, storm: true }),
  totem: (t) => ({ ...REST, y: 0.9 + 0.7 * S(t * 1.6), lean: [-0.08, 0, 0], head: [-0.1, 0, 0], rarm: [-1.55 + 0.05 * S(t * 1.6), -0.42, 0], larm: [-1.55 + 0.05 * S(t * 1.6), 0.42, 0], rleg: [0.16, 0, -0.05], lleg: [0.05, 0, 0.07], item: 'totem', charm: true }),
  win: (t) => ({ ...REST, y: Math.max(0, S(t * 6.2)) * 3.4, lean: [-0.06, 0, 0], head: [-0.16, 0, 0], rarm: [-0.2, 0, -2.62 + 0.2 * S(t * 12.4)], larm: [-0.2, 0, 2.62 + 0.2 * S(t * 12.4)], rleg: [0.15 * S(t * 6.2), 0, -0.1], lleg: [-0.15 * S(t * 6.2), 0, 0.1] }),
  wave: (t) => ({ ...REST, lean: [0, 0, 0.03], head: [0, 0, 0.07 * S(t * 3)], rarm: [-0.1, 0, -2.55 + 0.3 * S(t * 8)], larm: [0.04 * S(t), 0, 0.1] }),
  walk: (t) => ({ ...REST, y: 0.4 * Math.abs(S(t * 6)), rarm: [0.75 * S(t * 6), 0, -0.06], larm: [-0.75 * S(t * 6), 0, 0.06], rleg: [-0.8 * S(t * 6), 0, 0], lleg: [0.8 * S(t * 6), 0, 0] }),
  beaten: (t) => ({ ...REST, lean: [0.3 + 0.02 * S(t * 1.8), 0, 0], head: [0.42, 0, 0], rarm: [-0.22, 0, -0.04], larm: [-0.22, 0, 0.04] }),
  sleep: (t) => ({ ...REST, lean: [0.16 + 0.03 * S(t), 0, 0], head: [0.5 + 0.05 * S(t), 0.1, 0.1] }),
};

// ---------------------------------------------------------------------------------------------- drawing

let gl;
let sheet;
let prog;
let at = {};
let bodies = {};
const slabs = {};

function shader(type, code) {
  const s = gl.createShader(type);
  gl.shaderSource(s, code);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function setup() {
  sheet = document.createElement('canvas');
  gl = sheet.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return false;
  prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=2) in vec3 n; layout(location=3) in vec4 c;
    uniform mat4 M, V; out vec2 u; out vec3 N, W; out vec4 C;
    void main() { vec4 w = M * vec4(p, 1.); W = w.xyz; N = mat3(M) * n; u = uv; C = c; gl_Position = V * w; }`));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec2 u; in vec3 N, W; in vec4 C; out vec4 o;
    uniform sampler2D T, G; uniform float textured, shine, dark, glint, clock; uniform vec3 rim, eye;
    void main() {
      vec4 a = textured > .5 ? texture(T, u) : C;
      if (a.a < .35) discard;
      vec3 n = normalize(N), v = normalize(eye - W);
      float key = max(dot(n, normalize(vec3(-.5, .7, .75))), 0.), fill = max(dot(n, normalize(vec3(.7, .15, .6))), 0.);
      float back = max(dot(n, normalize(vec3(.85, .35, -.45))), 0.) + .6 * max(dot(n, normalize(vec3(-.9, .2, -.5))), 0.);
      float graze = pow(1. - abs(dot(n, v)), 2.);
      vec3 col = a.rgb * (textured > .5 ? .4 + .62 * key + .2 * fill : .72 + .5 * key + .2 * fill);
      col *= mix(.5, 1., smoothstep(-1., 13., W.y));
      col += rim * (back * .55 + graze * .5) * (.65 + shine) * (textured > .5 ? 1. : .22);
      // the glint of what is enchanted: an eighth of the game's picture over each item, drifting as it does
      if (glint > .5) col += texture(G, mat2(.985, .174, -.174, .985) * u / 8. + vec2(-clock / 27.5, clock / 7.5)).rgb * .6;
      col = mix(col, vec3(dot(col, vec3(.3, .5, .2))) * vec3(.42, .36, .55), dark);
      o = vec4(min(col, 1.), 1.);
    }`));
  gl.linkProgram(prog);
  for (const n of ['M', 'V', 'T', 'G', 'textured', 'rim', 'eye', 'shine', 'dark', 'glint', 'clock']) at[n] = gl.getUniformLocation(prog, n);
  for (const [name, part] of Object.entries(PARTS)) {
    const a = [];
    const b = [];
    box(a, part.from, part.size, part.uv, 0);
    box(b, part.from, part.size, part.over, part.puff);
    bodies[name] = [mesh(new Float32Array(a)), mesh(new Float32Array(b))];
  }
  gl.enable(gl.DEPTH_TEST);
  const img = new Image();
  img.onload = () => {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    shiny = true;
    figures.forEach((f) => f.once());
  };
  img.src = 'assets/items/glint.webp';
  return true;
}
let shiny = false;

function mesh(data) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [[3, 0], [2, 3], [3, 5], [4, 8]].forEach(([n, off], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, off * 4);
  });
  return { vao, n: data.length / 12 };
}
const paint = (m, M) => {
  gl.uniformMatrix4fv(at.M, false, M);
  gl.bindVertexArray(m.vao);
  gl.drawArrays(gl.TRIANGLES, 0, m.n);
};

// ---------------------------------------------------------------------------------------------- skins

const skins = new Map();
/** An old 64x32 skin gets its left limbs from the right ones. */
function whole(img) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  if (img.height === 32) {
    const flip = (sx, sy, w, h, dx, dy) => (g.save(), g.translate(dx + w, dy), g.scale(-1, 1), g.drawImage(img, sx, sy, w, h, 0, 0, w, h), g.restore());
    for (const [x, y] of [[0, 16], [40, 16]]) {
      const [X, Y] = x ? [32, 48] : [16, 48];
      flip(x + 4, y, 4, 4, X + 4, Y); flip(x + 8, y, 4, 4, X + 8, Y);
      flip(x, y + 4, 4, 12, X + 8, Y + 4); flip(x + 4, y + 4, 4, 12, X + 4, Y + 4); flip(x + 8, y + 4, 4, 12, X, Y + 4); flip(x + 12, y + 4, 4, 12, X + 12, Y + 4);
    }
  }
  return c;
}
/** Whoever has no skin known wears the practice's: a hood of violet dusk. */
function plain() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const f = (col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
  f('#2a1848', 0, 0, 64, 64);
  g.clearRect(32, 0, 32, 16); g.clearRect(0, 32, 56, 16); g.clearRect(0, 48, 16, 16); g.clearRect(48, 48, 16, 16);
  f('#1a0e30', 0, 8, 32, 8); f('#f1dcff', 9, 10, 6, 5); f('#140a24', 9, 10, 6, 1);
  f('#b04dff', 10, 12, 1, 1); f('#b04dff', 13, 12, 1, 1);
  f('#3b2266', 16, 20, 24, 12); f('#b04dff', 23, 20, 2, 12); f('#1c1034', 0, 20, 16, 12); f('#1c1034', 16, 52, 16, 12); f('#5a34a0', 40, 20, 16, 5); f('#5a34a0', 32, 52, 16, 5);
  return c;
}
export function skin(hash) {
  const key = hash || '';
  let s = skins.get(key);
  if (!s) {
    s = { ready: false };
    skins.set(key, s);
    const keep = (c) => {
      s.canvas = c;
      s.ready = true;
      if (gl) {
        s.tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, s.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      }
      figures.forEach((f) => f.skin === key && f.once());
    };
    if (!hash) keep(plain());
    else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => keep(whole(img));
      img.onerror = () => keep(plain());
      img.src = hash.includes('/') ? hash : TEXTURES + hash;
    }
  }
  return s;
}

// ---------------------------------------------------------------------------------------------- the figures

const figures = new Set();
const pointer = { x: innerWidth / 2, y: innerHeight / 2, moved: 0 };
addEventListener('pointermove', (e) => ((pointer.x = e.clientX), (pointer.y = e.clientY), (pointer.moved = performance.now())), { passive: true });
const seen = new IntersectionObserver((list) => list.forEach((e) => {
  const f = e.target.figure;
  if (f) ((f.visible = e.isIntersecting), f.visible && wake());
}), { rootMargin: '80px' });

const near = (a, b, k) => a + (b - a) * k;
const hex = (c) => [0, 2, 4].map((i) => parseInt(c.slice(1 + i, 3 + i), 16) / 255);

class Figure {
  constructor(canvas, props) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.now = { ...POSES.idle(0) };
    this.spin = 0;
    this.throw = 0;
    this.born = performance.now() + Math.random() * 4000;
    this.visible = false;
    this.zoom = 1;
    this.rim = [0.69, 0.35, 1];
    this.drop = 0;
    canvas.figure = this;
    this.set(props);
    seen.observe(canvas);
    figures.add(this);
    if (props.drag) this.hold();
  }

  /** skin, slim, pose, item (over the pose's), rim (#hex), zoom, yaw, dark (0-1), follow (whether the head does). */
  set(p) {
    if ('skin' in p) {
      this.skin = p.skin || '';
      skin(this.skin);
    }
    if (p.rim) this.aim = hex(p.rim);
    for (const k of ['slim', 'pose', 'item', 'zoom', 'yaw', 'dark', 'follow', 'low', 'tilt']) if (k in p) this[k] = p[k];
    this.once();
    return this;
  }

  /** A pose for a while, then the one before. */
  play(pose, ms) {
    if (still.matches) return;
    this.act = { pose, until: performance.now() + ms };
    wake();
  }

  /** Comes down from above and lands. */
  fall(delay = 0) {
    if (still.matches) return;
    this.drop = performance.now() + delay;
    wake();
  }

  hold() {
    const c = this.canvas;
    c.style.touchAction = 'pan-y';
    c.style.cursor = 'grab';
    let last = null;
    c.addEventListener('pointerdown', (e) => ((last = e.clientX), (this.throw = 0), c.setPointerCapture(e.pointerId), (c.style.cursor = 'grabbing')));
    c.addEventListener('pointermove', (e) => {
      if (last === null) return;
      this.throw = (e.clientX - last) * 0.011;
      this.spin += this.throw;
      last = e.clientX;
      wake();
    });
    const up = () => ((last = null), (c.style.cursor = 'grab'));
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
  }

  once() {
    this.dirty = true;
    wake();
  }

  gone() {
    seen.unobserve(this.canvas);
    figures.delete(this);
    this.canvas.figure = null;
  }

  draw(ms, dt) {
    const c = this.canvas;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (!w || !h) return;
    if (c.width !== w || c.height !== h) ((c.width = w), (c.height = h));
    const s = skin(this.skin);
    const g = this.ctx;
    g.clearRect(0, 0, w, h);
    if (!s.ready) return;
    if (!gl) return flat(g, s.canvas, w, h, this.slim);
    const t = still.matches ? 0.4 : (ms - this.born) / 1000;
    if (this.act && ms > this.act.until) this.act = null;
    const want = (POSES[this.act?.pose ?? this.pose] ?? POSES.idle)(t);
    const k = this.seen && !still.matches ? 1 - Math.exp(-dt * 8) : 1;
    this.seen = true;
    const n = this.now;
    n.y = near(n.y, want.y, k);
    for (const j of ['lean', 'head', 'rarm', 'larm', 'rleg', 'lleg']) n[j] = n[j].map((v, i) => near(v, want[j][i], k));
    n.yaw = near(n.yaw, want.yaw, k);
    if (this.aim) this.rim = this.rim.map((v, i) => near(v, this.aim[i], k));
    this.spin += this.throw;
    this.throw *= Math.exp(-dt * 3.2);
    // the head follows the pointer, a little and slowly
    let [hx, hy] = [0, 0];
    if (this.follow !== false && !still.matches) {
      const r = c.getBoundingClientRect();
      hx = Math.max(-0.75, Math.min(0.75, (pointer.x - r.left - r.width / 2) / 620));
      hy = Math.max(-0.32, Math.min(0.4, (pointer.y - r.top - r.height * 0.26) / 560));
    }
    this.look = this.look ? [near(this.look[0], hx, k * 0.6), near(this.look[1], hy, k * 0.6)] : [hx, hy];
    let fall = 0;
    let squash = 0;
    if (this.drop) {
      const u = (ms - this.drop) / 620;
      if (u >= 1.5) this.drop = 0;
      else if (u < 1) fall = (1 - Math.max(0, u) ** 2) * 62;
      else squash = S((u - 1) * 2 * Math.PI) * (1.5 - u) * 0.5;
    }
    const zoom = this.zoom ?? 1;
    const eye = [0, 19, 74 / zoom];
    const V = mul(lens(0.56, w / h, 1, 400), mul(turn(0.045, 0, 0), move(0, -(this.low ?? 16.4), -eye[2])));
    const root = mul(move(0, n.y + fall, 0), mul(turn(0, n.yaw + (this.yaw ?? 0) + this.spin, 0), squash ? scaleY(1 - squash * 0.3) : I()));
    const hips = mul(root, mul(move(0, 12, 0), mul(turn(...n.lean), move(0, -12, 0))));
    const joint = (base, part, r) => mul(base, mul(move(...part.at), turn(...r)));
    const arms = this.slim ? ['rarmS', 'larmS'] : ['rarm', 'larm'];
    const M = {
      body: joint(hips, PARTS.body, [0, 0, 0]),
      head: joint(hips, PARTS.head, [n.head[0] + this.look[1], n.head[1] + this.look[0] - n.yaw * 0.6, n.head[2]]),
      rleg: joint(root, PARTS.rleg, n.rleg),
      lleg: joint(root, PARTS.lleg, n.lleg),
    };
    M[arms[0]] = joint(hips, PARTS[arms[0]], n.rarm);
    M[arms[1]] = joint(hips, PARTS[arms[1]], n.larm);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(at.V, false, V);
    gl.uniform3f(at.eye, ...eye);
    const bolt = want.storm && !still.matches ? Math.max(0, S(t * 2.3) * S(t * 11.7) * S(t * 29)) ** 2 * 3 : 0;
    gl.uniform3f(at.rim, ...this.rim);
    gl.uniform1f(at.shine, bolt);
    gl.uniform1f(at.dark, this.dark ?? 0);
    gl.uniform1f(at.textured, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    gl.uniform1i(at.T, 0);
    for (const layer of [0, 1]) for (const [name, m] of Object.entries(M)) paint(bodies[name][layer], m);
    const item = this.item ?? want.item;
    if (HELD[item]) {
      slabs[item] ??= mesh(item === 'trident' ? trident() : slab(item));
      const arm = want.left ? arms[1] : arms[0];
      gl.uniform1f(at.textured, 0);
      gl.uniform1f(at.glint, shiny && HELD[item].glint ? 1 : 0);
      gl.uniform1f(at.clock, t);
      gl.uniform1i(at.G, 1);
      const tilt = this.tilt ?? want.tilt ?? 0; // how far the wrist turns it
      const hold = tilt ? mul(move(0, -10, 0), mul(turn(tilt, 0, 0), move(0, 10, 0))) : I();
      paint(slabs[item], mul(M[arm], mul(hold, grip(item, want.left))));
      gl.uniform1f(at.glint, 0);
    }
    // what they stand on: a shadow that shrinks as they rise
    const lift = Math.max(0, n.y + fall);
    const sh = Math.max(0.15, 1 - lift / 40);
    const unit = h / (2 * Math.tan(0.28) * eye[2]);
    const gy = h / 2 + ((this.low ?? 16.4) + 0.3) * unit * 0.985;
    g.save();
    g.translate(w / 2, gy);
    g.scale(1, 0.22);
    const rad = 11 * unit * sh;
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    grad.addColorStop(0, `rgba(3,0,8,${0.75 * sh})`);
    grad.addColorStop(1, 'rgba(3,0,8,0)');
    g.fillStyle = grad;
    g.fillRect(-rad, -rad, rad * 2, rad * 2);
    g.restore();
    g.drawImage(sheet, 0, sheet.height - h, w, h, 0, 0, w, h);
  }
}
const scaleY = (y) => ((o) => ((o[5] = y), (o[0] = o[10] = 1 + (1 - y) * 0.5), o))(I());

/** Without WebGL: the front of the skin, flat. */
function flat(g, c, w, h, slim) {
  const u = Math.min(h / 34, w / 18);
  const a = slim ? 3 : 4;
  const [x, y] = [w / 2, h / 2 - 16 * u];
  g.imageSmoothingEnabled = false;
  const p = (sx, sy, sw, sh, dx, dy) => g.drawImage(c, sx, sy, sw, sh, x + dx * u, y + dy * u, sw * u, sh * u);
  p(8, 8, 8, 8, -4, 0); p(40, 8, 8, 8, -4, 0); p(20, 20, 8, 12, -4, 8); p(20, 36, 8, 12, -4, 8);
  p(44, 20, a, 12, -4 - a, 8); p(36, 52, a, 12, 4, 8); p(4, 20, 4, 12, -4, 20); p(20, 52, 4, 12, 0, 20);
}

let running = false;
let last = 0;
let made;
function wake() {
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);
}
function loop(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = ms;
  let any = false;
  let [W, H] = [0, 0];
  const list = [...figures].filter((f) => f.visible || f.dirty);
  if (gl) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const f of list) ((W = Math.max(W, f.canvas.clientWidth * dpr)), (H = Math.max(H, f.canvas.clientHeight * dpr)));
    if (W > sheet.width || H > sheet.height) ((sheet.width = Math.max(sheet.width, Math.ceil(W))), (sheet.height = Math.max(sheet.height, Math.ceil(H))));
  }
  for (const f of list) {
    f.dirty = false;
    f.draw(ms, dt);
    any ||= f.visible;
  }
  // with motion reduced nobody asks for another frame, except who could not be drawn in this one
  running = !document.hidden && ((any && !still.matches) || list.some((f) => f.dirty));
  if (running) requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => !document.hidden && wake());
addEventListener('resize', () => figures.forEach((f) => f.once()));

export function figure(canvas, props = {}) {
  made ??= (() => {
    try {
      return setup();
    } catch {
      gl = null;
      return false;
    }
  })();
  return canvas.figure ? canvas.figure.set(props) : new Figure(canvas, props);
}
