import * as THREE from "three";

const LENGTH_SEGMENTS = 14;
const WIDTH_SEGMENTS = 6;
const WIDEST_AT = 0.7;

/** Half-width along the petal: narrow claw, broad upper blade, pointed tip. */
function halfWidth(t: number): number {
  if (t <= WIDEST_AT) {
    return 0.5 * (0.24 + 0.76 * Math.sin((t / WIDEST_AT) * (Math.PI / 2)));
  }

  const taper = (t - WIDEST_AT) / (1 - WIDEST_AT);
  return 0.5 * Math.max(0, 1 - taper * taper) ** 0.6;
}

/**
 * Unit petal from its base at the origin to its tip at y = 1. The tip curls
 * toward +z and the edges cup upward; an instance's z scale sets the depth.
 */
export function createPetalGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= LENGTH_SEGMENTS; row += 1) {
    const t = row / LENGTH_SEGMENTS;
    const width = halfWidth(t);

    for (let column = 0; column <= WIDTH_SEGMENTS; column += 1) {
      const across = (column / WIDTH_SEGMENTS) * 2 - 1;
      const curl = 0.75 * t ** 2.4;
      const cup = 0.55 * across * across * width;
      positions.push(across * width, t, curl + cup);

      // Shade the base and midrib so overlapping layers stay distinct.
      const shade = 0.5 + 0.5 * t - (column === WIDTH_SEGMENTS / 2 ? 0.08 : 0);
      colors.push(shade, shade, shade);
    }
  }

  const stride = WIDTH_SEGMENTS + 1;
  for (let row = 0; row < LENGTH_SEGMENTS; row += 1) {
    for (let column = 0; column < WIDTH_SEGMENTS; column += 1) {
      const a = row * stride + column;
      const b = a + stride;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
