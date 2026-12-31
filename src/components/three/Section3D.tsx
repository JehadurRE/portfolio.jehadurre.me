import { useEffect, useRef } from 'react';

/**
 * Section3D
 * ---------
 * A small (~120px) decorative Canvas2D wireframe of a procedurally
 * generated 3D shape — sphere, cube, the Platonic solids, torus,
 * torus knot, or a layered petal "bloom". Vertices/edges are built in
 * code (golden-ratio polyhedra, parametric rings for torus/knot/bloom),
 * projected with a simple perspective divide, and rotated from elapsed
 * time plus scroll position. Pink strokes (#DB2777 at the back shading
 * to #ec4899 at the front) with a single amber accent point.
 *
 * Pauses when off-screen or the tab is hidden, renders one static frame
 * for prefers-reduced-motion, caps DPR at 2, and is aria-hidden.
 * No dependencies.
 */

export type Section3DShape =
  | 'sphere'
  | 'cube'
  | 'icosahedron'
  | 'octahedron'
  | 'dodecahedron'
  | 'torus'
  | 'torusKnot'
  | 'bloom';

type Vec3 = [number, number, number];

interface Geometry {
  vertices: Vec3[];
  edges: Array<[number, number]>;
  accent: Vec3;
}

const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Scale so the farthest vertex sits on a sphere of radius 0.95. */
function normalise(vertices: Vec3[]): Vec3[] {
  let max = 0;
  for (const v of vertices) max = Math.max(max, Math.hypot(v[0], v[1], v[2]));
  const s = max > 0 ? 0.95 / max : 1;
  return vertices.map((v): Vec3 => [v[0] * s, v[1] * s, v[2] * s]);
}

/**
 * Edges between every pair of vertices at (approximately) the minimum
 * pairwise distance — exact for the Platonic solids and the cube.
 */
function nearestEdges(vertices: Vec3[]): Array<[number, number]> {
  let min = Infinity;
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const a = vertices[i];
      const b = vertices[j];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d > 1e-6 && d < min) min = d;
    }
  }
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const a = vertices[i];
      const b = vertices[j];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d < min * 1.05) edges.push([i, j]);
    }
  }
  return edges;
}

function polyhedron(vertices: Vec3[]): Geometry {
  const verts = normalise(vertices);
  return { vertices: verts, edges: nearestEdges(verts), accent: verts[0] };
}

function buildSphere(): Geometry {
  const lonCount = 12;
  const latAngles = [-60, -30, 0, 30, 60].map((deg) => (deg * Math.PI) / 180);
  const vertices: Vec3[] = [[0, 1, 0], [0, -1, 0]];
  const rings: number[][] = [];
  for (const lat of latAngles) {
    const ring: number[] = [];
    for (let i = 0; i < lonCount; i++) {
      const lon = (i / lonCount) * Math.PI * 2;
      ring.push(vertices.length);
      vertices.push([
        Math.cos(lat) * Math.sin(lon),
        Math.sin(lat),
        Math.cos(lat) * Math.cos(lon),
      ]);
    }
    rings.push(ring);
  }
  const edges: Array<[number, number]> = [];
  rings.forEach((ring, r) => {
    for (let i = 0; i < lonCount; i++) {
      edges.push([ring[i], ring[(i + 1) % lonCount]]);
      if (r + 1 < rings.length) edges.push([ring[i], rings[r + 1][i]]);
    }
  });
  const topRing = rings[rings.length - 1];
  const bottomRing = rings[0];
  for (let i = 0; i < lonCount; i++) {
    edges.push([0, topRing[i]]);
    edges.push([1, bottomRing[i]]);
  }
  const verts = normalise(vertices);
  return { vertices: verts, edges, accent: verts[0] };
}

function buildCube(): Geometry {
  const s = 0.62;
  const vertices: Vec3[] = [];
  for (const x of [-s, s]) {
    for (const y of [-s, s]) {
      for (const z of [-s, s]) vertices.push([x, y, z]);
    }
  }
  return polyhedron(vertices);
}

function buildIcosahedron(): Geometry {
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices: Vec3[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-phi, phi]) {
      vertices.push([0, a, b], [a, b, 0], [b, 0, a]);
    }
  }
  return polyhedron(vertices);
}

function buildOctahedron(): Geometry {
  return polyhedron([
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]);
}

function buildDodecahedron(): Geometry {
  const phi = (1 + Math.sqrt(5)) / 2;
  const inv = 1 / phi;
  const vertices: Vec3[] = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) vertices.push([x, y, z]);
    }
  }
  for (const a of [-inv, inv]) {
    for (const b of [-phi, phi]) {
      vertices.push([0, a, b], [a, b, 0], [b, 0, a]);
    }
  }
  return polyhedron(vertices);
}

/** Parametric ring grid shared by torus-style shapes. */
function ringGrid(
  rows: number,
  cols: number,
  point: (row: number, col: number) => Vec3,
  wrapRows: boolean,
): Geometry {
  const vertices: Vec3[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) vertices.push(point(r, c));
  }
  const edges: Array<[number, number]> = [];
  const idx = (r: number, c: number): number =>
    ((r % rows) + rows) % rows * cols + (((c % cols) + cols) % cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      edges.push([idx(r, c), idx(r, c + 1)]);
      if (wrapRows || r + 1 < rows) edges.push([idx(r, c), idx(r + 1, c)]);
    }
  }
  const verts = normalise(vertices);
  return { vertices: verts, edges, accent: verts[0] };
}

function buildTorus(): Geometry {
  const major = 0.68;
  const minor = 0.3;
  const around = 20;
  const tube = 9;
  return ringGrid(
    around,
    tube,
    (r, c): Vec3 => {
      const u = (r / around) * Math.PI * 2;
      const v = (c / tube) * Math.PI * 2;
      const ringR = major + minor * Math.cos(v);
      return [ringR * Math.cos(u), minor * Math.sin(v), ringR * Math.sin(u)];
    },
    true,
  );
}

function buildTorusKnot(): Geometry {
  // (2, 3) torus knot centreline with a small 5-sided tube around it.
  const segments = 84;
  const sides = 5;
  const tubeR = 0.13;
  const centre = (t: number): Vec3 => {
    const r = 0.62 + 0.26 * Math.cos(3 * t);
    return [r * Math.cos(2 * t), 0.26 * Math.sin(3 * t), r * Math.sin(2 * t)];
  };
  return ringGrid(
    segments,
    sides,
    (row, col): Vec3 => {
      const t = (row / segments) * Math.PI * 2;
      const c = centre(t);
      const ahead = centre(t + 0.01);
      const tangent: Vec3 = [ahead[0] - c[0], ahead[1] - c[1], ahead[2] - c[2]];
      const tLen = Math.hypot(tangent[0], tangent[1], tangent[2]) || 1;
      const tn: Vec3 = [tangent[0] / tLen, tangent[1] / tLen, tangent[2] / tLen];
      // Normal from the radial direction, binormal completes the frame.
      const radial: Vec3 = [c[0], 0, c[2]];
      const rLen = Math.hypot(radial[0], radial[1], radial[2]) || 1;
      const rn: Vec3 = [radial[0] / rLen, 0, radial[2] / rLen];
      const binormal: Vec3 = [
        tn[1] * rn[2] - tn[2] * rn[1],
        tn[2] * rn[0] - tn[0] * rn[2],
        tn[0] * rn[1] - tn[1] * rn[0],
      ];
      const a = (col / sides) * Math.PI * 2;
      const off: Vec3 = [
        (rn[0] * Math.cos(a) + binormal[0] * Math.sin(a)) * tubeR,
        (rn[1] * Math.cos(a) + binormal[1] * Math.sin(a)) * tubeR,
        (rn[2] * Math.cos(a) + binormal[2] * Math.sin(a)) * tubeR,
      ];
      return [c[0] + off[0], c[1] + off[1], c[2] + off[2]];
    },
    true,
  );
}

function buildBloom(): Geometry {
  const vertices: Vec3[] = [];
  const edges: Array<[number, number]> = [];

  const petalLayer = (
    count: number,
    length: number,
    width: number,
    zBase: number,
    rotOffset: number,
  ): void => {
    const steps = 9;
    for (let petal = 0; petal < count; petal++) {
      const angle = rotOffset + (petal / count) * Math.PI * 2;
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle);
      const perpX = -dirY;
      const perpY = dirX;
      const outline: number[] = [];
      // One side out, the other side back: a closed teardrop loop.
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const radial = 0.1 + length * t;
        const half = width * Math.pow(Math.sin(Math.PI * t), 0.8);
        const z = zBase + 0.2 * Math.sin(Math.PI * t) - 0.12 * t;
        outline.push(vertices.length);
        vertices.push([
          dirX * radial + perpX * half,
          dirY * radial + perpY * half,
          z,
        ]);
      }
      for (let s = steps - 1; s >= 1; s--) {
        const t = s / steps;
        const radial = 0.1 + length * t;
        const half = width * Math.pow(Math.sin(Math.PI * t), 0.8);
        const z = zBase + 0.2 * Math.sin(Math.PI * t) - 0.12 * t;
        outline.push(vertices.length);
        vertices.push([
          dirX * radial - perpX * half,
          dirY * radial - perpY * half,
          z,
        ]);
      }
      for (let i = 0; i < outline.length; i++) {
        edges.push([outline[i], outline[(i + 1) % outline.length]]);
      }
    }
  };

  petalLayer(8, 0.82, 0.21, -0.05, 0);
  petalLayer(6, 0.55, 0.16, 0.1, Math.PI / 6);

  // Centre ring.
  const ringStart = vertices.length;
  const ringCount = 12;
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * Math.PI * 2;
    vertices.push([Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.22]);
  }
  for (let i = 0; i < ringCount; i++) {
    edges.push([ringStart + i, ringStart + ((i + 1) % ringCount)]);
  }

  const verts = normalise(vertices);
  return { vertices: verts, edges, accent: [0, 0, 0.3] };
}

function buildGeometry(shape: Section3DShape): Geometry {
  switch (shape) {
    case 'sphere':
      return buildSphere();
    case 'cube':
      return buildCube();
    case 'icosahedron':
      return buildIcosahedron();
    case 'octahedron':
      return buildOctahedron();
    case 'dodecahedron':
      return buildDodecahedron();
    case 'torus':
      return buildTorus();
    case 'torusKnot':
      return buildTorusKnot();
    case 'bloom':
      return buildBloom();
  }
}

/* Stroke colours: #DB2777 (back) -> #ec4899 (front), amber accent. */
const PINK_BACK: [number, number, number] = [219, 39, 119];
const PINK_FRONT: [number, number, number] = [236, 72, 153];

export default function Section3D({
  shape,
  className = '',
}: {
  shape: Section3DShape;
  className?: string;
}): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const geometry = buildGeometry(shape);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cssW = 120;
    let cssH = 120;
    let dpr = 1;
    let onScreen = true;
    let raf = 0;

    const project = (
      v: Vec3,
      rotX: number,
      rotY: number,
      scale: number,
    ): { x: number; y: number; z: number } => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const x1 = v[0] * cy + v[2] * sy;
      const z1 = -v[0] * sy + v[2] * cy;
      const y2 = v[1] * cx - z1 * sx;
      const z2 = v[1] * sx + z1 * cx;
      const persp = 3.2 / (3.2 - z2 * 0.6);
      return {
        x: cssW / 2 + x1 * scale * persp,
        y: cssH / 2 - y2 * scale * persp,
        z: z2,
      };
    };

    const draw = (now: number): void => {
      const time = reducedMotion ? 1.2 : now / 1000;
      const scroll = reducedMotion ? 0 : window.scrollY;
      const rotY = time * 0.45 + scroll * 0.0022;
      const rotX = 0.5 + Math.sin(time * 0.3) * 0.18 + scroll * 0.0011;
      const scale = Math.min(cssW, cssH) * 0.4;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.15;

      const projected = geometry.vertices.map((v) => project(v, rotX, rotY, scale));
      const sortedEdges = geometry.edges
        .map((edge) => ({
          edge,
          depth: (projected[edge[0]].z + projected[edge[1]].z) / 2,
        }))
        .sort((a, b) => a.depth - b.depth);

      for (const { edge, depth } of sortedEdges) {
        const a = projected[edge[0]];
        const b = projected[edge[1]];
        const front = clamp((depth + 0.95) / 1.9, 0, 1);
        const r = Math.round(lerp(PINK_BACK[0], PINK_FRONT[0], front));
        const g = Math.round(lerp(PINK_BACK[1], PINK_FRONT[1], front));
        const bl = Math.round(lerp(PINK_BACK[2], PINK_FRONT[2], front));
        ctx.strokeStyle = `rgba(${r},${g},${bl},${(0.32 + front * 0.63).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Vertex dots only where they stay legible (polyhedra, sphere, bloom).
      if (geometry.vertices.length <= 80) {
        ctx.fillStyle = 'rgba(249,168,212,0.55)';
        for (const p of projected) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Amber accent point with a soft halo.
      const accent = project(geometry.accent, rotX, rotY, scale);
      ctx.fillStyle = 'rgba(245,158,11,0.25)';
      ctx.beginPath();
      ctx.arc(accent.x, accent.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(accent.x, accent.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    };

    const shouldRun = (): boolean => !reducedMotion && onScreen && !document.hidden;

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

    const resize = (): void => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, rect.width || 120);
      cssH = Math.max(1, rect.height || 120);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (reducedMotion || !shouldRun()) draw(performance.now());
    };

    const onVisibility = (): void => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        if (onScreen) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(canvas);

    document.addEventListener('visibilitychange', onVisibility);

    resize();
    draw(performance.now());
    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [shape]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-[120px] w-[120px] ${className}`}
    />
  );
}
