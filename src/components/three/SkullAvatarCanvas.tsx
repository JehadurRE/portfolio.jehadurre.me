import { useEffect, useRef } from 'react';

/**
 * SkullAvatarCanvas
 * -----------------
 * A raw-WebGL POINTS particle morph between a procedural skull and a
 * stylised avatar bust. No three.js, no dependencies: both shapes are
 * sampled procedurally (ellipsoids, jaw arc, teeth row / hair cap, face,
 * neck, shoulders) and mixed in the vertex shader with a noise burst
 * that peaks mid-morph and settles sharp.
 *
 * Interaction: click/tap toggles skull <-> avatar; scrolling past 40% of
 * the viewport morphs to the avatar, returning near the top morphs back
 * (auto-triggers only fire on threshold crossings and never fight a
 * manual click for a few seconds). Idle motion is a slow damped sway
 * with pointer parallax — no spin, no glitch.
 *
 * Falls back to Canvas2D (same points, CPU-projected) when WebGL is
 * unavailable, renders a static avatar frame for prefers-reduced-motion,
 * pauses off-screen / when the tab is hidden, caps DPR at 2, and cleans
 * up every listener and GL resource on unmount. Purely decorative:
 * aria-hidden canvases inside a role="img" wrapper, no visible text.
 */

type Vec3 = [number, number, number];
type Rgb = [number, number, number];

interface ParticleData {
  count: number;
  skullPos: Float32Array;
  avatarPos: Float32Array;
  skullCol: Float32Array;
  avatarCol: Float32Array;
  seedDir: Float32Array;
  phase: Float32Array;
  size: Float32Array;
}

interface Sample {
  p: Vec3;
  c: Rgb;
}

/* ------------------------------------------------------------------ */
/* Small deterministic helpers                                         */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function scaleRgb(c: Rgb, s: number): Rgb {
  return [clamp(c[0] * s, 0, 1), clamp(c[1] * s, 0, 1), clamp(c[2] * s, 0, 1)];
}

/** Gaussian-ish random via Box–Muller, driven by the seeded rng. */
function gauss(rng: () => number): number {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

function randomDir(rng: () => number): Vec3 {
  const x = gauss(rng);
  const y = gauss(rng);
  const z = gauss(rng);
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

function ellipsoid(dir: Vec3, centre: Vec3, radii: Vec3): Vec3 {
  return [
    centre[0] + dir[0] * radii[0],
    centre[1] + dir[1] * radii[1],
    centre[2] + dir[2] * radii[2],
  ];
}

/* Palette (normalised RGB) */
const IVORY: Rgb = [0.953, 0.918, 0.831];
const TEETH: Rgb = [0.98, 0.965, 0.925];
const PINK: Rgb = [0.925, 0.282, 0.6]; // #ec4899
const PINK_LIGHT: Rgb = [0.976, 0.659, 0.831]; // #f9a8d4
const PINK_DEEP: Rgb = [0.514, 0.094, 0.271]; // #831843
const AMBER: Rgb = [0.961, 0.62, 0.043]; // #f59e0b
const SKIN: Rgb = [0.91, 0.678, 0.51];
const SKIN_SHADOW: Rgb = [0.76, 0.52, 0.38];
const PLUM_TOP: Rgb = [0.216, 0.063, 0.188];
const PLUM_DARK: Rgb = [0.141, 0.039, 0.125];

/* ------------------------------------------------------------------ */
/* Procedural sampling — skull                                         */
/* ------------------------------------------------------------------ */

/** True when a front-facing point falls inside an eye socket. */
function inEyeSocket(p: Vec3): boolean {
  if (p[2] < 0.12) return false;
  const dx = (Math.abs(p[0]) - 0.235) / 0.155;
  const dy = (p[1] - 0.16) / 0.175;
  return dx * dx + dy * dy < 1;
}

/** True when a front-facing point falls inside the nasal cavity. */
function inNasalCavity(p: Vec3): boolean {
  if (p[2] < 0.18 || p[1] > 0.05 || p[1] < -0.26) return false;
  const halfWidth = 0.032 + 0.085 * ((0.05 - p[1]) / 0.31); // widens downward
  return Math.abs(p[0]) < halfWidth;
}

function skullColour(p: Vec3, rng: () => number, sparkChance: number): Rgb {
  const roll = rng();
  if (roll < sparkChance * 0.62) return mixRgb(PINK, PINK_LIGHT, rng() * 0.6);
  if (roll < sparkChance) return AMBER;
  const shade = 0.68 + 0.34 * clamp((p[2] + 0.62) / 1.24, 0, 1);
  const jitter = 0.92 + rng() * 0.14;
  return scaleRgb(mixRgb(IVORY, PINK_LIGHT, rng() * 0.08), shade * jitter);
}

function sampleSkull(rng: () => number): Sample {
  for (let attempt = 0; attempt < 48; attempt++) {
    const part = rng();

    if (part < 0.46) {
      // Cranium dome.
      const dir = randomDir(rng);
      if (dir[1] < -0.62) continue;
      const p = ellipsoid(dir, [0, 0.35, -0.02], [0.6, 0.66, 0.62]);
      if (p[1] < 0.2) p[0] *= 0.84 + 0.16 * clamp((p[1] + 0.3) / 0.5, 0, 1);
      if (inEyeSocket(p) || inNasalCavity(p)) continue;
      return { p, c: skullColour(p, rng, 0.11) };
    }

    if (part < 0.72) {
      // Face / cheek mass, biased to the front, sockets + nose carved out.
      const dir = randomDir(rng);
      dir[2] = dir[2] * 0.7 + 0.55;
      const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
      const n: Vec3 = [dir[0] / len, dir[1] / len, dir[2] / len];
      const p = ellipsoid(n, [0, -0.02, 0.16], [0.47, 0.44, 0.4]);
      if (p[1] < -0.2) p[0] *= 1 - 0.22 * clamp((-p[1] - 0.2) / 0.26, 0, 1);
      if (p[1] < -0.47 || inEyeSocket(p) || inNasalCavity(p)) continue;
      return { p, c: skullColour(p, rng, 0.1) };
    }

    if (part < 0.82) {
      // Jaw: U-shaped arc plus the two rami rising at the sides.
      let p: Vec3;
      if (rng() < 0.3) {
        const side = rng() < 0.5 ? -1 : 1;
        p = [
          side * (0.35 + gauss(rng) * 0.02),
          -0.56 + rng() * 0.42,
          -0.06 + gauss(rng) * 0.03,
        ];
      } else {
        const theta = (rng() * 2 - 1) * 1.28;
        p = [
          0.37 * Math.sin(theta) + gauss(rng) * 0.015,
          -0.56 - 0.1 * Math.cos(theta) + (rng() - 0.5) * 0.13,
          0.34 * Math.cos(theta) - 0.08 + gauss(rng) * 0.015,
        ];
      }
      return { p, c: skullColour(p, rng, 0.06) };
    }

    if (part < 0.91) {
      // Teeth row: separated columns hanging below the face mass.
      const col = Math.floor(rng() * 12);
      const x = -0.275 + (col + 0.18 + rng() * 0.64) * (0.55 / 12);
      const p: Vec3 = [
        x,
        -0.3 - rng() * 0.145,
        0.4 - 0.55 * x * x + gauss(rng) * 0.008,
      ];
      const shade = 0.82 + rng() * 0.18;
      return { p, c: scaleRgb(TEETH, shade) };
    }

    // Accents: socket rims, brow ridge, cheekbones.
    const sub = rng();
    let p: Vec3;
    if (sub < 0.45) {
      const side = rng() < 0.5 ? -1 : 1;
      const a = rng() * Math.PI * 2;
      p = [
        side * 0.235 + Math.cos(a) * 0.165,
        0.16 + Math.sin(a) * 0.185,
        0.47 - 0.1 * Math.abs(Math.cos(a)) + gauss(rng) * 0.01,
      ];
    } else if (sub < 0.72) {
      const side = rng() < 0.5 ? -1 : 1;
      const t = rng();
      p = [
        side * lerp(0.06, 0.42, t),
        0.4 - 0.07 * t + gauss(rng) * 0.012,
        0.5 - 0.16 * t * t,
      ];
    } else {
      const side = rng() < 0.5 ? -1 : 1;
      const t = rng();
      p = [
        side * lerp(0.46, 0.29, t) + gauss(rng) * 0.012,
        lerp(-0.04, -0.31, t),
        lerp(0.3, 0.42, t),
      ];
    }
    return { p, c: skullColour(p, rng, 0.16) };
  }
  // Extremely unlikely fallback: top of the cranium.
  return { p: [0, 1.0, 0], c: IVORY };
}

/* ------------------------------------------------------------------ */
/* Procedural sampling — avatar                                        */
/* ------------------------------------------------------------------ */

function sampleAvatar(rng: () => number): Sample {
  for (let attempt = 0; attempt < 48; attempt++) {
    const part = rng();

    if (part < 0.32) {
      // Pink hair cap: covers crown, back and sides, face opening carved.
      const dir = randomDir(rng);
      const p = ellipsoid(dir, [0, 0.34, -0.02], [0.57, 0.65, 0.57]);
      if (p[2] > 0.18 && p[1] < 0.52 && Math.abs(p[0]) < 0.4) continue;
      if (p[1] < -0.42) continue;
      const highlight = clamp((p[1] + 0.2) / 1.2, 0, 1) * 0.55 + rng() * 0.3;
      let c = mixRgb(PINK_DEEP, PINK, clamp(highlight + 0.25, 0, 1));
      c = mixRgb(c, PINK_LIGHT, clamp(highlight - 0.45, 0, 1) * 0.8);
      if (rng() < 0.03) c = AMBER;
      return { p, c };
    }

    if (part < 0.64) {
      // Warm skin face, front-biased, chin tapered.
      const dir = randomDir(rng);
      dir[2] = dir[2] * 0.65 + 0.55;
      const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
      const n: Vec3 = [dir[0] / len, dir[1] / len, dir[2] / len];
      const p = ellipsoid(n, [0, 0.16, 0.08], [0.44, 0.57, 0.45]);
      if (p[1] < 0) p[0] *= 1 - 0.34 * clamp(-p[1] / 0.45, 0, 1);
      if (p[1] < -0.43) continue;
      const shade = 0.8 + 0.26 * clamp((p[2] + 0.3) / 0.85, 0, 1);
      let c = scaleRgb(mixRgb(SKIN_SHADOW, SKIN, rng() * 0.7 + 0.2), shade);
      // Soft blush on the cheeks.
      const blush =
        Math.exp(-(((Math.abs(p[0]) - 0.24) / 0.11) ** 2 + ((p[1] + 0.02) / 0.1) ** 2));
      if (p[2] > 0.25) c = mixRgb(c, PINK_LIGHT, blush * 0.45);
      return { p, c };
    }

    if (part < 0.68) {
      // Eyes (deep plum) and lips (pink) as small dense clusters.
      if (rng() < 0.62) {
        const side = rng() < 0.5 ? -1 : 1;
        const p: Vec3 = [
          side * 0.165 + gauss(rng) * 0.034,
          0.27 + gauss(rng) * 0.024,
          0.5 + gauss(rng) * 0.008,
        ];
        return { p, c: rng() < 0.12 ? PINK : PLUM_DARK };
      }
      const x = (rng() * 2 - 1) * 0.105;
      const p: Vec3 = [
        x,
        -0.13 - 0.018 * Math.cos((x / 0.105) * (Math.PI / 2)) + gauss(rng) * 0.008,
        0.475 - 0.35 * x * x,
      ];
      return { p, c: mixRgb(PINK, [0.859, 0.153, 0.467], rng()) };
    }

    if (part < 0.75) {
      // Neck.
      const theta = (rng() * 2 - 1) * 1.25;
      const p: Vec3 = [
        0.155 * Math.sin(theta),
        -0.4 - rng() * 0.27,
        0.04 + 0.14 * Math.cos(theta),
      ];
      return { p, c: scaleRgb(SKIN_SHADOW, 0.9 + rng() * 0.18) };
    }

    // Shoulders / deep-plum top, widening downward, V neckline carved.
    const t = rng();
    const halfW = 0.34 + 0.52 * t;
    const x = (rng() * 2 - 1) * halfW;
    const y = -0.64 - 0.44 * t;
    if (y > -0.74 && Math.abs(x) < 0.2) continue;
    const p: Vec3 = [
      x,
      y,
      0.3 * (1 - (x / halfW) ** 2) * (0.7 + 0.3 * t) - 0.05 + gauss(rng) * 0.012,
    ];
    let c = mixRgb(PLUM_DARK, PLUM_TOP, rng() * 0.8 + clamp(p[2], 0, 0.3));
    if (y > -0.71) c = mixRgb(c, PINK, 0.35); // pink trim along the neckline
    if (rng() < 0.025) c = rng() < 0.6 ? PINK_LIGHT : AMBER;
    return { p, c };
  }
  return { p: [0, 0.95, 0], c: PINK };
}

/**
 * Build both point clouds. Each cloud is sorted into the same spatial
 * order (top-to-bottom bands, left-to-right inside a band) so particle i
 * morphs to a nearby particle — crown to hair, face to face, jaw to
 * shoulders — instead of crossing the whole figure.
 */
function buildData(count: number): ParticleData {
  const rng = mulberry32(0x5eed1234);
  const skull: Sample[] = [];
  const avatar: Sample[] = [];
  for (let i = 0; i < count; i++) skull.push(sampleSkull(rng));
  for (let i = 0; i < count; i++) avatar.push(sampleAvatar(rng));

  const byBandThenX = (a: Sample, b: Sample): number => {
    const band = Math.round(b.p[1] / 0.07) - Math.round(a.p[1] / 0.07);
    return band !== 0 ? band : a.p[0] - b.p[0];
  };
  skull.sort(byBandThenX);
  avatar.sort(byBandThenX);

  const data: ParticleData = {
    count,
    skullPos: new Float32Array(count * 3),
    avatarPos: new Float32Array(count * 3),
    skullCol: new Float32Array(count * 3),
    avatarCol: new Float32Array(count * 3),
    seedDir: new Float32Array(count * 3),
    phase: new Float32Array(count),
    size: new Float32Array(count),
  };
  for (let i = 0; i < count; i++) {
    const s = skull[i];
    const a = avatar[i];
    data.skullPos.set(s.p, i * 3);
    data.avatarPos.set(a.p, i * 3);
    data.skullCol.set(s.c, i * 3);
    data.avatarCol.set(a.c, i * 3);
    data.seedDir.set(randomDir(rng), i * 3);
    data.phase[i] = rng();
    data.size[i] = 0.72 + rng() * 0.95;
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* WebGL plumbing                                                      */
/* ------------------------------------------------------------------ */

const VERT_SRC = `
attribute vec3 aSkull;
attribute vec3 aAvatar;
attribute vec3 aSkullCol;
attribute vec3 aAvatarCol;
attribute vec3 aSeed;
attribute float aPhase;
attribute float aSize;
uniform float uMix;
uniform float uTime;
uniform vec2 uSway;
uniform vec2 uScale;
uniform vec2 uOffset;
uniform float uPointSize;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 pos = mix(aSkull, aAvatar, uMix);
  float burst = sin(3.14159265 * uMix);
  float swirl = burst * (aPhase - 0.5) * 0.9;
  float cs = cos(swirl);
  float sn = sin(swirl);
  pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
  pos += aSeed * (burst * (0.16 + 0.30 * aPhase));
  pos.y += sin(uTime * 0.8 + aPhase * 6.2831853) * 0.004;
  float cy = cos(uSway.y);
  float sy = sin(uSway.y);
  pos.xz = mat2(cy, -sy, sy, cy) * pos.xz;
  float cx = cos(uSway.x);
  float sx = sin(uSway.x);
  pos.yz = mat2(cx, -sx, sx, cx) * pos.yz;
  float persp = 2.6 / (2.6 - pos.z * 0.55);
  gl_Position = vec4(pos.xy * uScale * persp + uOffset, 0.0, 1.0);
  gl_PointSize = uPointSize * aSize * persp * (1.0 + burst * 0.35);
  float depth = clamp(0.72 + pos.z * 0.45, 0.45, 1.08);
  vColor = mix(aSkullCol, aAvatarCol, uMix) * depth;
  vAlpha = clamp(0.55 + pos.z * 0.55, 0.28, 0.96);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.16, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}
`;

interface GlState {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  shaders: WebGLShader[];
  buffers: WebGLBuffer[];
  attribs: Record<string, number>;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  src: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createGl(canvas: HTMLCanvasElement): GlState | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    depth: false,
    stencil: false,
  }) as WebGLRenderingContext | null;
  if (!gl) return null;

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  const attribs: Record<string, number> = {};
  for (const name of ['aSkull', 'aAvatar', 'aSkullCol', 'aAvatarCol', 'aSeed', 'aPhase', 'aSize']) {
    attribs[name] = gl.getAttribLocation(program, name);
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of ['uMix', 'uTime', 'uSway', 'uScale', 'uOffset', 'uPointSize']) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  return { gl, program, shaders: [vert, frag], buffers: [], attribs, uniforms };
}

function uploadData(state: GlState, data: ParticleData): void {
  const { gl } = state;
  for (const buffer of state.buffers) gl.deleteBuffer(buffer);
  state.buffers = [];

  const bind = (name: string, values: Float32Array, itemSize: number): void => {
    const loc = state.attribs[name];
    if (loc < 0) return;
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, itemSize, gl.FLOAT, false, 0, 0);
    state.buffers.push(buffer);
  };

  bind('aSkull', data.skullPos, 3);
  bind('aAvatar', data.avatarPos, 3);
  bind('aSkullCol', data.skullCol, 3);
  bind('aAvatarCol', data.avatarCol, 3);
  bind('aSeed', data.seedDir, 3);
  bind('aPhase', data.phase, 1);
  bind('aSize', data.size, 1);
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const MORPH_MS = 1450;
const MANUAL_HOLD_MS = 4000;
const DESKTOP_POINTS = 9000;
const MOBILE_POINTS = 4200;

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export default function SkullAvatarCanvas({
  className = '',
}: {
  className?: string;
}): JSX.Element {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const glCanvas = glCanvasRef.current;
    const fallbackCanvas = fallbackCanvasRef.current;
    if (!wrapper || !glCanvas || !fallbackCanvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileWidth = (): boolean => window.innerWidth < 768;
    let data = buildData(isMobileWidth() ? MOBILE_POINTS : DESKTOP_POINTS);

    const glState = createGl(glCanvas);
    const ctx2d = glState ? null : fallbackCanvas.getContext('2d');
    if (!glState && !ctx2d) return undefined;
    glCanvas.style.display = glState ? 'block' : 'none';
    fallbackCanvas.style.display = glState ? 'none' : 'block';
    if (glState) uploadData(glState, data);

    /* ---- morph state ---- */
    const startAbove = window.scrollY > window.innerHeight * 0.4;
    let target = reducedMotion || startAbove ? 1 : 0;
    let fromMix = target;
    let animStart = 0;
    let manualUntil = 0;
    let zoneAbove = startAbove;
    let zoneNearTop = window.scrollY < window.innerHeight * 0.1;

    const mixAt = (now: number): number => {
      if (animStart === 0) return target;
      const t = clamp((now - animStart) / MORPH_MS, 0, 1);
      return lerp(fromMix, target, easeInOutCubic(t));
    };

    /* ---- view state ---- */
    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let onScreen = true;
    let raf = 0;
    const pointerTarget = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    const layout = (): { scaleX: number; scaleY: number; offX: number; offY: number } => {
      const aspect = cssW / Math.max(cssH, 1);
      const mobile = isMobileWidth() || aspect < 0.85;
      if (mobile) {
        // Smaller, pushed right and up so hero copy stays readable.
        const scaleY = Math.min(0.54, aspect * 1.05);
        return { scaleX: scaleY / aspect, scaleY, offX: 0.36, offY: 0.34 };
      }
      const scaleY = Math.min(0.86, aspect * 1.05);
      return { scaleX: scaleY / aspect, scaleY, offX: 0, offY: 0 };
    };

    const drawGl = (now: number, mix: number, swayX: number, swayY: number): void => {
      if (!glState) return;
      const { gl, uniforms } = glState;
      const { scaleX, scaleY, offX, offY } = layout();
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(glState.program);
      gl.uniform1f(uniforms.uMix, mix);
      gl.uniform1f(uniforms.uTime, now / 1000);
      gl.uniform2f(uniforms.uSway, swayX, swayY);
      gl.uniform2f(uniforms.uScale, scaleX, scaleY);
      gl.uniform2f(uniforms.uOffset, offX, offY);
      const pointSize = clamp(Math.min(cssW, cssH) / 300, 1.6, 2.6) * dpr;
      gl.uniform1f(uniforms.uPointSize, pointSize);
      gl.drawArrays(gl.POINTS, 0, data.count);
    };

    const draw2d = (now: number, mix: number, swayX: number, swayY: number): void => {
      if (!ctx2d) return;
      const { scaleX, scaleY, offX, offY } = layout();
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, cssW, cssH);
      const burst = Math.sin(Math.PI * mix);
      const baseSize = clamp(Math.min(cssW, cssH) / 300, 1.6, 2.6);
      const cy = Math.cos(swayY);
      const sy = Math.sin(swayY);
      const cx = Math.cos(swayX);
      const sx = Math.sin(swayX);
      const time = now / 1000;

      for (let i = 0; i < data.count; i++) {
        const i3 = i * 3;
        let x = lerp(data.skullPos[i3], data.avatarPos[i3], mix);
        let y = lerp(data.skullPos[i3 + 1], data.avatarPos[i3 + 1], mix);
        let z = lerp(data.skullPos[i3 + 2], data.avatarPos[i3 + 2], mix);

        const phase = data.phase[i];
        const swirl = burst * (phase - 0.5) * 0.9;
        const cs = Math.cos(swirl);
        const sn = Math.sin(swirl);
        const swirledX = x * cs + z * sn;
        z = -x * sn + z * cs;
        x = swirledX;
        const burstAmt = burst * (0.16 + 0.3 * phase);
        x += data.seedDir[i3] * burstAmt;
        y += data.seedDir[i3 + 1] * burstAmt + Math.sin(time * 0.8 + phase * 6.2831853) * 0.004;
        z += data.seedDir[i3 + 2] * burstAmt;

        const rx = x * cy + z * sy;
        const rz = -x * sy + z * cy;
        const ry = y * cx - rz * sx;
        const rz2 = y * sx + rz * cx;

        const persp = 2.6 / (2.6 - rz2 * 0.55);
        const px = ((rx * scaleX * persp + offX) * 0.5 + 0.5) * cssW;
        const py = (0.5 - (ry * scaleY * persp + offY) * 0.5) * cssH;
        if (px < -4 || px > cssW + 4 || py < -4 || py > cssH + 4) continue;

        const depth = clamp(0.72 + rz2 * 0.45, 0.45, 1.08);
        const r = Math.round(lerp(data.skullCol[i3], data.avatarCol[i3], mix) * depth * 255);
        const g = Math.round(lerp(data.skullCol[i3 + 1], data.avatarCol[i3 + 1], mix) * depth * 255);
        const b = Math.round(lerp(data.skullCol[i3 + 2], data.avatarCol[i3 + 2], mix) * depth * 255);
        ctx2d.globalAlpha = clamp(0.55 + rz2 * 0.55, 0.28, 0.96);
        ctx2d.fillStyle = `rgb(${r},${g},${b})`;
        const s = baseSize * data.size[i] * persp * (1 + burst * 0.35);
        ctx2d.beginPath();
        ctx2d.arc(px, py, s * 0.5, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.globalAlpha = 1;
    };

    const draw = (now: number): void => {
      const mix = reducedMotion ? 1 : mixAt(now);
      // Damped pointer parallax + slow idle sway (never a spin).
      pointer.x += (pointerTarget.x - pointer.x) * 0.045;
      pointer.y += (pointerTarget.y - pointer.y) * 0.045;
      const t = now / 1000;
      const swayY = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.1 + pointer.x * 0.18;
      const swayX = reducedMotion ? 0 : Math.sin(t * 0.27 + 1) * 0.05 + pointer.y * 0.1;
      if (glState) drawGl(now, mix, swayX, swayY);
      else draw2d(now, mix, swayX, swayY);
    };

    const shouldRun = (): boolean =>
      !reducedMotion && onScreen && !document.hidden;

    const loop = (now: number): void => {
      raf = 0;
      draw(now);
      if (shouldRun()) raf = window.requestAnimationFrame(loop);
    };
    const startLoop = (): void => {
      if (raf === 0 && shouldRun()) raf = window.requestAnimationFrame(loop);
    };
    const stopLoop = (): void => {
      if (raf !== 0) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const goTo = (next: number, manual: boolean): void => {
      if (reducedMotion || next === target) return;
      const now = performance.now();
      fromMix = mixAt(now);
      target = next;
      animStart = now;
      if (manual) manualUntil = now + MANUAL_HOLD_MS;
      startLoop();
    };

    /* ---- sizing ---- */
    const resize = (): void => {
      const rect = wrapper.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);
      if (glCanvas.width !== w || glCanvas.height !== h) {
        glCanvas.width = w;
        glCanvas.height = h;
      }
      if (fallbackCanvas.width !== w || fallbackCanvas.height !== h) {
        fallbackCanvas.width = w;
        fallbackCanvas.height = h;
      }
      const desired = isMobileWidth() ? MOBILE_POINTS : DESKTOP_POINTS;
      if (desired !== data.count) {
        data = buildData(desired);
        if (glState) uploadData(glState, data);
      }
      if (reducedMotion || !shouldRun()) draw(performance.now());
    };

    /* ---- listeners ---- */
    const onClick = (): void => goTo(target === 1 ? 0 : 1, true);

    const onScroll = (): void => {
      const vh = window.innerHeight;
      const above = window.scrollY > vh * 0.4;
      const nearTop = window.scrollY < vh * 0.1;
      const now = performance.now();
      if (above && !zoneAbove && now >= manualUntil) goTo(1, false);
      if (nearTop && !zoneNearTop && now >= manualUntil) goTo(0, false);
      zoneAbove = above;
      zoneNearTop = nearTop;
    };

    const onPointerMove = (event: PointerEvent): void => {
      pointerTarget.x = clamp((event.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      pointerTarget.y = clamp((event.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    };

    const onVisibility = (): void => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        if (onScreen) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(wrapper);

    wrapper.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    draw(performance.now());
    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      wrapper.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      if (glState) {
        const { gl } = glState;
        for (const buffer of glState.buffers) gl.deleteBuffer(buffer);
        gl.deleteProgram(glState.program);
        for (const shader of glState.shaders) gl.deleteShader(shader);
      }
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label="Particle portrait morphing between a skull and a stylised avatar"
      className={`relative h-full min-h-[280px] w-full cursor-pointer touch-manipulation overflow-hidden ${className}`}
    >
      <canvas
        ref={glCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />
      <canvas
        ref={fallbackCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ display: 'none' }}
      />
    </div>
  );
}
