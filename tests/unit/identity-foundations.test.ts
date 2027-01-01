import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve("app/globals.css"), "utf8");
const tailwindConfig = readFileSync(resolve("tailwind.config.ts"), "utf8");

function getBlock(selector: string) {
  const selectorStart = css.indexOf(selector);
  const blockStart = css.indexOf("{", selectorStart);

  if (selectorStart === -1 || blockStart === -1) {
    throw new Error(`Missing CSS block for ${selector}`);
  }

  let depth = 0;
  for (let index = blockStart; index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}") depth -= 1;
    if (depth === 0) return css.slice(blockStart + 1, index);
  }

  throw new Error(`Unclosed CSS block for ${selector}`);
}

function getCustomProperties(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((match) => [
      match[1],
      match[2].trim(),
    ]),
  );
}

function resolveColor(
  value: string,
  properties: Record<string, string>,
  visited = new Set<string>(),
): string {
  const variable = value.match(/^var\((--[\w-]+)(?:,\s*([^)]+))?\)$/);
  if (!variable) return value;

  const [, name, fallback] = variable;
  if (visited.has(name)) throw new Error(`Circular CSS variable: ${name}`);

  const nextValue = properties[name] ?? fallback;
  if (!nextValue) throw new Error(`Unresolved CSS variable: ${name}`);

  return resolveColor(nextValue, properties, new Set(visited).add(name));
}

function relativeLuminance(hex: string) {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)
    ?.map((channel) => Number.parseInt(channel, 16) / 255);

  if (!channels || channels.length !== 3) {
    throw new Error(`Expected a six-digit hex color, received ${hex}`);
  }

  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4,
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground: string, background: string) {
  const light = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const dark = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );

  return (light + 0.05) / (dark + 0.05);
}

describe("Chrysanthemum Identity foundations", () => {
  const lightProperties = getCustomProperties(getBlock(":root {"));
  const darkProperties = {
    ...lightProperties,
    ...getCustomProperties(getBlock(':root[data-theme="dark"]')),
  };

  it.each([
    ["light body", lightProperties, "--color-ink", "--color-canvas"],
    ["light muted text", lightProperties, "--color-ink-muted", "--color-canvas"],
    ["light links", lightProperties, "--color-accent", "--color-canvas"],
    ["dark body", darkProperties, "--color-ink", "--color-canvas"],
    ["dark muted text", darkProperties, "--color-ink-muted", "--color-canvas"],
    ["dark links", darkProperties, "--color-accent", "--color-canvas"],
  ])("keeps %s at WCAG AA text contrast", (_, properties, foreground, background) => {
    const foregroundColor = resolveColor(properties[foreground], properties);
    const backgroundColor = resolveColor(properties[background], properties);

    expect(contrastRatio(foregroundColor, backgroundColor)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("exposes semantic identity tokens to Tailwind", () => {
    for (const token of [
      "canvas",
      "surface",
      "ink",
      "accent",
      "highlight",
      "verified",
      "page-gutter",
      "editorial",
      "control",
      "petal",
      "deliberate",
      "bloom",
    ]) {
      expect(tailwindConfig).toContain(token);
    }
  });

  it("defines responsive reading, grid, focus, and touch foundations", () => {
    expect(css).toContain("--measure-readable: 72ch");
    expect(css).toMatch(
      /\.identity-grid\s*{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 64rem\)[\s\S]*grid-template-columns:\s*repeat\(12,/,
    );
    expect(css).toContain("--touch-target-min: 2.75rem");
    expect(css).toContain("outline: var(--focus-width) solid var(--color-focus-ring)");
  });

  it("globally suppresses non-essential motion when requested", () => {
    const reducedMotion = getBlock("@media (prefers-reduced-motion: reduce)");

    expect(reducedMotion).toContain("--motion-distance: 0");
    expect(reducedMotion).toContain("animation-iteration-count: 1 !important");
    expect(reducedMotion).toContain("transition-duration: 0.01ms !important");
    expect(reducedMotion).toContain("scroll-behavior: auto !important");
  });
});
