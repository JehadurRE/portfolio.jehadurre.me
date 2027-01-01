import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        "surface-muted": "var(--color-surface-muted)",
        ink: "var(--color-ink)",
        muted: "var(--color-ink-muted)",
        border: "var(--color-border)",
        accent: "var(--color-accent)",
        "accent-strong": "var(--color-accent-strong)",
        "accent-contrast": "var(--color-accent-contrast)",
        highlight: "var(--color-highlight)",
        verified: "var(--color-verified)",
      },
      fontFamily: {
        sans: ["var(--font-family-sans)"],
        display: ["var(--font-family-display)"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        display: [
          "var(--font-size-display)",
          {
            lineHeight: "var(--line-height-display)",
            letterSpacing: "var(--letter-spacing-display)",
            fontWeight: "620",
          },
        ],
        title: [
          "var(--font-size-title)",
          {
            lineHeight: "var(--line-height-heading)",
            letterSpacing: "var(--letter-spacing-heading)",
            fontWeight: "560",
          },
        ],
        lead: [
          "var(--font-size-lead)",
          { lineHeight: "var(--line-height-body)" },
        ],
        body: [
          "var(--font-size-body)",
          { lineHeight: "var(--line-height-body)" },
        ],
        small: [
          "var(--font-size-small)",
          { lineHeight: "var(--line-height-body)" },
        ],
      },
      spacing: {
        "page-gutter": "var(--space-page-gutter)",
        section: "var(--space-section)",
        "section-compact": "var(--space-section-compact)",
        cluster: "var(--space-cluster)",
        "touch-target": "var(--touch-target-min)",
      },
      maxWidth: {
        page: "var(--layout-max-width)",
        readable: "var(--measure-readable)",
        narrow: "var(--measure-narrow)",
      },
      gridTemplateColumns: {
        editorial: "repeat(12, minmax(0, 1fr))",
      },
      gap: {
        gutter: "var(--grid-gutter)",
      },
      borderRadius: {
        control: "var(--radius-control)",
        panel: "var(--radius-panel)",
        petal: "var(--radius-petal)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        focus: "0 0 0 var(--focus-width) var(--color-focus-ring)",
      },
      transitionDuration: {
        instant: "var(--duration-instant)",
        fast: "var(--duration-fast)",
        normal: "var(--duration-normal)",
        deliberate: "var(--duration-deliberate)",
      },
      transitionTimingFunction: {
        standard: "var(--ease-standard)",
        bloom: "var(--ease-bloom)",
      },
    },
  },
  plugins: [],
};

export default config;
