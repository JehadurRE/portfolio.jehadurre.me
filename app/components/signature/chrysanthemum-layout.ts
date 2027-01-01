export type SignatureQuality = "low" | "medium" | "high";

export type Vector3Tuple = readonly [number, number, number];

export type PetalInstance = {
  endpoint: Vector3Tuple;
  position: Vector3Tuple;
  ring: number;
  rotation: Vector3Tuple;
  scale: Vector3Tuple;
};

export type PollenInstance = {
  position: Vector3Tuple;
  scale: number;
};

export type GraphLayout = {
  edges: ReadonlyArray<readonly [number, number]>;
  nodes: ReadonlyArray<Vector3Tuple>;
};

type QualityConfig = {
  dpr: number;
  graphNodeCount: number;
  petalCounts: readonly [number, number, number];
  pollenCount: number;
};

export const SIGNATURE_QUALITY: Readonly<Record<SignatureQuality, QualityConfig>> = {
  low: {
    dpr: 1,
    graphNodeCount: 8,
    petalCounts: [14, 20, 26],
    pollenCount: 18,
  },
  medium: {
    dpr: 1.5,
    graphNodeCount: 12,
    petalCounts: [18, 26, 34],
    pollenCount: 28,
  },
  high: {
    dpr: 2,
    graphNodeCount: 16,
    petalCounts: [22, 32, 42],
    pollenCount: 40,
  },
} as const;

// Per ring, inner to outer. Petals are anchored at their base, so the rings
// overlap: short cupped petals in front of long, flatter ones.
const ringRadii = [0.24, 0.4, 0.56] as const;
const petalLengths = [1.05, 1.6, 2.16] as const;
const petalWidths = [0.28, 0.36, 0.4] as const;
const petalCurls = [0.95, 0.7, 0.46] as const;
const petalLifts = [0.5, 0.22, 0.02] as const;
const ringOffsets = [0.16, 0, -0.18] as const;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function createPetalLayout(quality: SignatureQuality): PetalInstance[] {
  return SIGNATURE_QUALITY[quality].petalCounts.flatMap((count, ring) => {
    const radius = ringRadii[ring];
    const length = petalLengths[ring];
    const phase = ring % 2 === 0 ? 0 : Math.PI / count;

    return Array.from({ length: count }, (_, index) => {
      const angle = phase + (index / count) * Math.PI * 2;
      const wave = Math.sin(index * 1.7 + ring) * 0.045;
      const petalLength = length * (1 + wave);
      const lift = petalLifts[ring] + wave;
      const endpointRadius = radius + petalLength * Math.cos(lift);

      return {
        endpoint: [
          Math.cos(angle) * endpointRadius,
          Math.sin(angle) * endpointRadius,
          ringOffsets[ring] + petalLength * Math.sin(lift),
        ],
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          ringOffsets[ring] + wave,
        ],
        ring,
        // Applied in ZYX order: lift the tip, then turn the petal to its angle.
        rotation: [lift, wave, angle - Math.PI / 2],
        scale: [petalWidths[ring], petalLength, petalCurls[ring]],
      } satisfies PetalInstance;
    });
  });
}

export function createPollenLayout(quality: SignatureQuality): PollenInstance[] {
  const count = SIGNATURE_QUALITY[quality].pollenCount;

  return Array.from({ length: count }, (_, index) => {
    const normalizedRadius = Math.sqrt((index + 0.5) / count);
    const angle = index * GOLDEN_ANGLE;
    const radius = normalizedRadius * 0.48;

    return {
      position: [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0.3 + (1 - normalizedRadius) * 0.12,
      ],
      scale: 0.72 + (index % 4) * 0.08,
    } satisfies PollenInstance;
  });
}

export function createGraphLayout(
  petals: ReadonlyArray<PetalInstance>,
  quality: SignatureQuality,
): GraphLayout {
  const outerPetals = petals.filter(({ ring }) => ring === 2);
  const nodeCount = Math.min(SIGNATURE_QUALITY[quality].graphNodeCount, outerPetals.length);
  const perimeterNodes = Array.from({ length: nodeCount }, (_, index) => {
    const petalIndex = Math.floor((index * outerPetals.length) / nodeCount);
    const [x, y, z] = outerPetals[petalIndex].endpoint;
    return [x, y, z - 0.08] as const;
  });
  const nodes = [[0, 0, 0.42] as const, ...perimeterNodes];
  const edges: Array<readonly [number, number]> = [];

  for (let index = 1; index < nodes.length; index += 1) {
    const next = index === nodes.length - 1 ? 1 : index + 1;
    edges.push([0, index], [index, next]);
  }

  return { edges, nodes };
}

export function clampParallax(value: Vector3Tuple): Vector3Tuple {
  const clamp = (coordinate: number) => Math.min(1, Math.max(-1, coordinate));
  return [clamp(value[0]), clamp(value[1]), 0];
}
