import { act } from "react";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { CaseStudyMedia } from "@/app/components/case-study/CaseStudyMedia";
import { contentRepository } from "@/content";

describe("Case Study media accessibility", () => {
  /** Validates: Requirements 6.5, 7.3 */
  it("exposes meaningful alternatives and captions without axe violations", async () => {
    const study = contentRepository.caseStudies.find(
      ({ slug }) => slug === "bangla-normalize",
    );
    if (!study) throw new Error("Missing bangla-normalize Case Study");

    const { container } = render(
      <main>
        <h1>bangla-normalize</h1>
        <CaseStudyMedia media={study.media} projectTitle="bangla-normalize" />
      </main>,
    );

    expect(
      screen.getByRole("img", { name: /visually equivalent Bangla strings/iu }),
    ).toBeVisible();
    expect(screen.getAllByRole("figure")).toHaveLength(study.media.length);
    expect(screen.getAllByRole("link")).toHaveLength(study.media.length);

    let results: Awaited<ReturnType<typeof axe>> | undefined;
    await act(async () => {
      results = await axe(container);
    });
    if (!results) throw new Error("axe did not return accessibility results");
    expect(results.violations).toEqual([]);
  });
});
