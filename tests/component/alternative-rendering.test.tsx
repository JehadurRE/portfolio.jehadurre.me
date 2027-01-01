import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import {
  AlternativeRendering,
  SIGNATURE_VIEWBOX,
  type AlternativeRenderingState,
} from "@/app/components/signature/AlternativeRendering";

const states: AlternativeRenderingState[] = [
  "loading",
  "failure",
  "reduced-motion",
  "no-webgl",
];

const componentCss = readFileSync(
  resolve("app/components/signature/AlternativeRendering.module.css"),
  "utf8",
);

describe("AlternativeRendering", () => {
  /** Validates: Requirements 2.5, 2.6 */
  it.each(states)("provides a stable %s presentation", (state) => {
    const { getByTestId } = render(<AlternativeRendering state={state} />);
    const rendering = getByTestId("alternative-rendering");

    expect(rendering).toHaveAttribute("data-rendering-state", state);
    expect(rendering.querySelector("animate, animateMotion, animateTransform")).toBeNull();
    expect(componentCss).not.toMatch(/\banimation(?:-name)?\s*:/);
    expect(componentCss).not.toMatch(/\btransition(?:-property)?\s*:/);
  });

  /** Validates: Requirement 6.5 */
  it("hides every decorative layer from assistive technology", async () => {
    const { container, getByTestId } = render(<AlternativeRendering />);
    const rendering = getByTestId("alternative-rendering");
    const svg = rendering.querySelector("svg");

    expect(rendering).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).not.toHaveAttribute("role");

    const accessibilityResults = await axe(container);
    expect(accessibilityResults.violations).toEqual([]);
  });

  /** Validates: Requirements 7.2, 7.3 */
  it("reserves one responsive frame for the static and WebGL presentations", () => {
    const { getByTestId } = render(<AlternativeRendering />);
    const rendering = getByTestId("alternative-rendering");
    const svg = rendering.querySelector("svg");

    expect(rendering).toHaveStyle({
      aspectRatio: `${SIGNATURE_VIEWBOX.width} / ${SIGNATURE_VIEWBOX.height}`,
    });
    expect(svg).toHaveAttribute(
      "viewBox",
      `0 0 ${SIGNATURE_VIEWBOX.width} ${SIGNATURE_VIEWBOX.height}`,
    );
    expect(svg).toHaveAttribute("width", String(SIGNATURE_VIEWBOX.width));
    expect(svg).toHaveAttribute("height", String(SIGNATURE_VIEWBOX.height));
    expect(componentCss).toContain("inline-size: 100%");
  });

  it("combines the flower, avatar, and network motifs in one composition", () => {
    const { container } = render(<AlternativeRendering />);

    expect(container.querySelector('[data-motif="chrysanthemum"]')).not.toBeNull();
    expect(container.querySelector('[data-motif="avatar-silhouette"]')).not.toBeNull();
    expect(container.querySelector('[data-motif="software-network"]')).not.toBeNull();
  });
});
