import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CaseStudyMedia } from "@/app/components/case-study/CaseStudyMedia";
import { contentRepository, type MediaAsset } from "@/content";

function caseStudy(slug: string) {
  const entry = contentRepository.caseStudies.find((item) => item.slug === slug);
  if (!entry) throw new Error(`Missing Case Study fixture: ${slug}`);
  return entry;
}

function publicAssetPath(src: string) {
  return resolve("public", src.replace(/^\//u, ""));
}

describe("Case Study media presentation", () => {
  it("renders responsive screenshots with reserved dimensions, meaningful alternatives, captions, and provenance", () => {
    const study = caseStudy("bijoy2unicode");
    const { container } = render(
      <CaseStudyMedia media={study.media} projectTitle="Bijoy2Unicode" />,
    );

    const image = screen.getByRole("img", { name: /Bijoy ANSI strings/iu });
    expect(image).toHaveAttribute("width", "1600");
    expect(image).toHaveAttribute("height", "619");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveAttribute("decoding", "async");

    const source = container.querySelector("source[type='image/webp']");
    expect(source).toHaveAttribute("srcset", expect.stringContaining("960w"));
    expect(source).toHaveAttribute("srcset", expect.stringContaining("1600w"));

    const figure = image.closest("figure");
    expect(figure).not.toBeNull();
    expect(within(figure as HTMLElement).getByText(/before-and-after fixture/iu)).toBeVisible();
    expect(
      within(figure as HTMLElement).getByRole("link", {
        name: /Screenshot source in the repository/iu,
      }),
    ).toHaveAttribute("href", expect.stringContaining("github.com/JehadurRE/Bijoy2Unicode"));
  });

  it("renders a source-linked code excerpt as keyboard-scrollable text rather than an image", () => {
    const study = caseStudy("bangla-normalize");
    render(<CaseStudyMedia media={study.media} projectTitle="bangla-normalize" />);

    const code = screen.getByText(/const DEFAULTS: Required<SearchKeyOptions>/u);
    expect(code.tagName).toBe("CODE");
    expect(code.closest("pre")).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("packages/bangla-normalize/src/search_key.ts")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /search_key\.ts, lines 33–42/iu }),
    ).toHaveAttribute("href", expect.stringMatching(/#L33-L42$/u));
  });

  it("ships only checked-in, bounded visual assets and keeps unsupported Case Studies media-free", () => {
    const visualMedia = contentRepository.caseStudies.flatMap((study) =>
      study.media.filter(
        (item): item is Extract<MediaAsset, { kind: "screenshot" | "diagram" }> =>
          item.kind !== "code",
      ),
    );

    for (const media of visualMedia) {
      expect(media.alt.trim().length).toBeGreaterThan(20);
      expect(media.width).toBeGreaterThan(0);
      expect(media.height).toBeGreaterThan(0);
      expect(existsSync(publicAssetPath(media.src))).toBe(true);
      expect(statSync(publicAssetPath(media.src)).size).toBeLessThan(100_000);

      for (const source of media.sources) {
        expect(existsSync(publicAssetPath(source.src))).toBe(true);
        expect(statSync(publicAssetPath(source.src)).size).toBeLessThan(100_000);
      }
    }

    expect(caseStudy("onnesha-assist").media).toEqual([]);
  });

  it("keeps every media record and verified outcome attached to public evidence", () => {
    for (const study of contentRepository.caseStudies) {
      for (const media of study.media) {
        expect(media.evidence.url).toMatch(/^https:\/\//u);
      }
      for (const outcome of study.outcomes) {
        expect(outcome.evidence.url).toMatch(/^https:\/\//u);
      }
    }
  });
});
