import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  CapabilitiesSection,
  JourneySection,
} from "@/app/components/HomeNarrative";
import {
  capabilityDomains,
  resolveCapabilityDomains,
} from "@/content/capabilities";
import { contentRepository } from "@/content";

const representedProjectCategories = [
  "bangla-computing",
  "developer-tools",
  "full-stack",
  "mobile",
  "applied-ai",
] as const;

describe("evidence-linked capability matrix", () => {
  it("resolves every capability to public project, research, or writing evidence", () => {
    const resolvedDomains = resolveCapabilityDomains(contentRepository);

    expect(resolvedDomains).toHaveLength(capabilityDomains.length);
    for (const domain of resolvedDomains) {
      expect(domain.evidence.length).toBeGreaterThan(0);
      expect(
        domain.evidence.every(({ href }) => href.startsWith("https://")),
      ).toBe(true);
    }

    expect(
      new Set(
        resolvedDomains.flatMap(({ evidence }) =>
          evidence.map(({ kind }) => kind),
        ),
      ),
    ).toEqual(new Set(["project", "research", "writing", "credential"]));
  });

  it("fails with the capability and missing record identified", () => {
    expect(() =>
      resolveCapabilityDomains(contentRepository, [
        {
          slug: "invalid-domain",
          title: "Invalid domain",
          description: "A deliberately invalid test record.",
          evidence: [{ kind: "project", slug: "missing-project" }],
        },
      ]),
    ).toThrowError(
      '[capabilities] slug "invalid-domain" field "evidence": project "missing-project" does not exist',
    );
  });

  it("represents the curated authored-work domains without ratings or unsupported years", () => {
    const projectSlugs = new Set<string>(
      capabilityDomains.flatMap(({ evidence }) =>
        evidence
          .filter(({ kind }) => kind === "project")
          .map(({ slug }) => slug),
      ),
    );
    const categories = new Set(
      contentRepository.authoredProjects
        .filter(({ slug }) => projectSlugs.has(slug))
        .flatMap(({ category }) => category),
    );

    representedProjectCategories.forEach((category) =>
      expect(categories).toContain(category),
    );

    const { container } = render(<CapabilitiesSection />);
    expect(container).not.toHaveTextContent(/[★☆]|\b\d+\+?\s+years?\b/iu);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("renders named evidence records as direct external links", () => {
    render(<CapabilitiesSection />);

    for (const domain of resolveCapabilityDomains(contentRepository)) {
      const article = screen.getByRole("article", { name: domain.title });
      const evidenceList = within(article).getByRole("list", {
        name: `Evidence for ${domain.title}`,
      });

      const linksByHref = new Map(
        within(evidenceList)
          .getAllByRole("link")
          .map((link) => [link.getAttribute("href"), link]),
      );

      for (const evidence of domain.evidence) {
        const link = linksByHref.get(evidence.href);
        expect(link).toBeInTheDocument();
        expect(link).toHaveAccessibleName(`${evidence.title}(external)`);
      }
    }
  });

  it("keeps all verified journey records in reverse chronological order", () => {
    const { container } = render(<JourneySection />);

    const journeyList = screen.getByRole("list", {
      name: "Chronological journey",
    });
    const dates = [
      ...container.querySelectorAll('time[data-role="start-date"]'),
    ].map((time) => time.getAttribute("datetime"));
    const expectedDates = contentRepository.journeyEntries
      .map(({ startDate }) => startDate)
      .sort((left, right) => right.localeCompare(left));

    expect(dates).toEqual(expectedDates);
    const directItems = [...journeyList.children].filter(
      (element) => element.tagName === "LI",
    );
    expect(directItems).toHaveLength(contentRepository.journeyEntries.length);
  });
});
