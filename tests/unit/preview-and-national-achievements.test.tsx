import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JourneyTimeline } from "@/app/components/JourneyTimeline";
import { contentRepository } from "@/content";

describe("national achievements, direct evidence URLs, and preview modal", () => {
  it("classifies key national honors as National Achievement with local preview images", () => {
    const expectedNationalSlugs = [
      "sher-e-bangla-smriti-britti-2013",
      "bangladesh-chemistry-olympiad-finalist",
      "fe-examination-passed",
    ];

    for (const slug of expectedNationalSlugs) {
      const entry = contentRepository.journeyEntries.find(
        (candidate) => candidate.slug === slug,
      );
      expect(entry).toBeDefined();
      expect(entry?.badgeLabel).toBe("National Achievement");
      expect(entry?.previewMedia?.length).toBeGreaterThan(0);

      for (const media of entry?.previewMedia ?? []) {
        if (media.src.startsWith("/")) {
          const assetPath = path.join(process.cwd(), "public", media.src);
          expect(fs.existsSync(assetPath)).toBe(true);
        }
      }
    }
  });

  it("replaces generic LinkedIn profile links on journey items with direct URLs", () => {
    for (const entry of contentRepository.journeyEntries) {
      for (const link of entry.evidence ?? []) {
        expect(link.url).not.toBe("https://www.linkedin.com/in/jehadurre");
        expect(link.label).not.toBe("LinkedIn profile");
      }
    }
  });

  it("opens and closes the certificate preview modal from the journey timeline", () => {
    render(<JourneyTimeline entries={contentRepository.journeyEntries} />);

    const heading = screen.getByRole("heading", {
      level: 3,
      name: "Sher-e-Bangla Smriti Britti 2013 Scholarship",
    });
    const card = heading.closest("li");
    expect(card).not.toBeNull();
    expect(within(card!).getByText("National Achievement")).toBeInTheDocument();

    fireEvent.click(
      within(card!).getByRole("button", { name: "Preview certificate" }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", {
        name: "Sher-e-Bangla Smriti Britti 2013 Scholarship",
      }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", {
        name: /View scholarship certificate on LinkedIn/i,
      }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("/overlay/Honor/605314892/treasury/"),
    );

    fireEvent.click(within(dialog).getByRole("button", { name: "Close preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
