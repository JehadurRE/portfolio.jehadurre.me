import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SIGNATURE_QUALITY,
  clampParallax,
  createGraphLayout,
  createPetalLayout,
  createPollenLayout,
  type SignatureQuality,
} from "@/app/components/signature/chrysanthemum-layout";

const qualities: SignatureQuality[] = ["low", "medium", "high"];
const avatarSource = readFileSync(resolve("app/model/JehadurRE.tsx"), "utf8");
const compositionSource = readFileSync(
  resolve("app/components/signature/ProceduralChrysanthemum.tsx"),
  "utf8",
);

describe("procedural signature composition", () => {
  /** Validates: Requirements 2.1, 2.2 */
  it.each(qualities)("builds three deterministic petal rings at %s quality", (quality) => {
    const petals = createPetalLayout(quality);
    const expectedCounts = SIGNATURE_QUALITY[quality].petalCounts;

    expect(petals).toHaveLength(expectedCounts.reduce((total, count) => total + count, 0));
    expect(createPetalLayout(quality)).toEqual(petals);
    expect(new Set(petals.map(({ ring }) => ring))).toEqual(new Set([0, 1, 2]));
    expect(
      petals.every(({ endpoint, position, rotation, scale }) =>
        [...endpoint, ...position, ...rotation, ...scale].every(Number.isFinite),
      ),
    ).toBe(true);
  });

  /** Validates: Requirement 2.3 */
  it("clamps composition parallax input to a bounded range", () => {
    expect(clampParallax([4, -3, 2])).toEqual([1, -1, 0]);
    expect(clampParallax([0.32, -0.48, 0])).toEqual([0.32, -0.48, 0]);
  });

  /** Validates: Requirements 2.2, 7.7 */
  it.each(qualities)("derives low-cost graph and pollen instances at %s quality", (quality) => {
    const petals = createPetalLayout(quality);
    const pollen = createPollenLayout(quality);
    const graph = createGraphLayout(petals, quality);

    expect(pollen).toHaveLength(SIGNATURE_QUALITY[quality].pollenCount);
    expect(graph.nodes).toHaveLength(SIGNATURE_QUALITY[quality].graphNodeCount + 1);
    expect(graph.edges).toHaveLength(SIGNATURE_QUALITY[quality].graphNodeCount * 2);
    expect(graph.edges.flat()).not.toContain(graph.nodes.length);
  });

  /** Validates: Requirement 7.7 */
  it("scales geometry and pixel density by the requested viewport quality", () => {
    const totals = qualities.map((quality) => createPetalLayout(quality).length);
    const dpr = qualities.map((quality) => SIGNATURE_QUALITY[quality].dpr);

    expect(totals[0]).toBeLessThan(totals[1]);
    expect(totals[1]).toBeLessThan(totals[2]);
    expect(dpr).toEqual([1, 1.5, 2]);
    expect(compositionSource).toContain("<instancedMesh");
  });

  it("loads the existing avatar with only the approved idle animation", () => {
    expect(avatarSource).toContain('/model/JehadurRE.glb');
    expect(avatarSource).toContain('/animations/Idle.fbx');
    expect(avatarSource).not.toContain('/animations/Typing.fbx');
    expect(avatarSource).not.toContain('/animations/Falling Idle.fbx');
    expect(avatarSource).not.toContain("console.");
    expect(avatarSource).not.toContain("useControls");
  });
});
