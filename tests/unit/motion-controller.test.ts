import { describe, expect, it } from "vitest";
import {
  calculateNetworkProgress,
  calculatePointerParallax,
  getCappedDevicePixelRatio,
  shouldAnimateScene,
} from "@/app/components/signature/motion-controller";

describe("Motion Controller calculations", () => {
  /** Validates: Requirements 2.4, 2.5, 6.7 */
  it("maps the selected-work boundary to one stable, reversible transition", () => {
    expect(calculateNetworkProgress(950, 1000)).toBe(0);
    expect(calculateNetworkProgress(750, 1000)).toBeCloseTo(0.5);
    expect(calculateNetworkProgress(550, 1000)).toBe(1);
    expect(calculateNetworkProgress(300, 1000)).toBe(1);
    expect(calculateNetworkProgress(1200, 1000)).toBe(0);

    const forward = calculateNetworkProgress(640, 1000);
    const reversed = calculateNetworkProgress(800, 1000);
    expect(reversed).toBeLessThan(forward);
  });

  /** Validates: Requirement 2.3 */
  it("keeps fine-pointer parallax subtle and bounded inside or outside the frame", () => {
    const bounds = { height: 400, left: 100, top: 50, width: 600 };

    expect(calculatePointerParallax(400, 250, bounds)).toEqual([0, 0, 0]);
    expect(calculatePointerParallax(-1000, 2000, bounds)).toEqual([-0.65, -0.45, 0]);
    expect(calculatePointerParallax(2000, -1000, bounds)).toEqual([0.65, 0.45, 0]);
    expect(calculatePointerParallax(400, 250, { ...bounds, width: 0 })).toEqual([
      0, 0, 0,
    ]);
  });

  /** Validates: Requirements 2.3, 7.4 */
  it("runs the scene only while visible, active, and motion-enabled", () => {
    expect(
      shouldAnimateScene({
        documentVisible: true,
        reducedMotion: false,
        sceneVisible: true,
      }),
    ).toBe(true);

    for (const inactiveState of [
      { documentVisible: false, reducedMotion: false, sceneVisible: true },
      { documentVisible: true, reducedMotion: false, sceneVisible: false },
      { documentVisible: true, reducedMotion: true, sceneVisible: true },
    ]) {
      expect(shouldAnimateScene(inactiveState)).toBe(false);
    }
  });

  /** Validates: Requirements 2.7, 7.4 */
  it("caps device pixel ratio by quality and constrained-device signals", () => {
    expect(getCappedDevicePixelRatio("low", { devicePixelRatio: 3 })).toBe(1);
    expect(getCappedDevicePixelRatio("medium", { devicePixelRatio: 3 })).toBe(1.5);
    expect(getCappedDevicePixelRatio("high", { devicePixelRatio: 3 })).toBe(2);
    expect(
      getCappedDevicePixelRatio("high", {
        devicePixelRatio: 3,
        hardwareConcurrency: 4,
      }),
    ).toBe(1.5);
    expect(
      getCappedDevicePixelRatio("high", {
        deviceMemory: 4,
        devicePixelRatio: 3,
      }),
    ).toBe(1.5);
    expect(
      getCappedDevicePixelRatio("high", {
        coarsePointer: true,
        devicePixelRatio: 3,
      }),
    ).toBe(1.5);
  });
});
