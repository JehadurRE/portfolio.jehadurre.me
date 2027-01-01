import { describe, expect, it } from "vitest";
import { contentRepository } from "@/content";
import {
  discoverProjects,
  emptyProjectFilters,
  normalizeProjectQuery,
  parseProjectDiscoveryParams,
  scoreProjectMatch,
  serializeProjectDiscoveryState,
  type ProjectRecord,
} from "@/lib/project-discovery";

const projects: ProjectRecord[] = [
  ...contentRepository.authoredProjects,
  ...contentRepository.contributions,
];

describe("project discovery", () => {
  /** Validates: Requirements 5.2, 5.3 */
  it("normalizes case and whitespace and ranks title matches above field matches", () => {
    expect(normalizeProjectQuery("  BIJOY2UNICODE\n tool  ")).toBe(
      "bijoy2unicode tool",
    );

    const bijoy = contentRepository.authoredProjects.find(
      ({ slug }) => slug === "bijoy2unicode",
    );
    expect(bijoy).toBeDefined();

    const exactTitle = scoreProjectMatch(bijoy!, "Bijoy2Unicode");
    const titlePrefix = scoreProjectMatch(bijoy!, "Bijoy");
    const technology = scoreProjectMatch(bijoy!, "TypeScript");

    expect(exactTitle).toBeGreaterThan(titlePrefix!);
    expect(titlePrefix).toBeGreaterThan(technology!);
  });

  /** Validates: Requirements 5.2, 5.3 */
  it("matches descriptions, technologies, topics, and derived section terms", () => {
    expect(discoverProjects(projects, {
      query: "document conversion",
      filters: emptyProjectFilters,
    }).map(({ slug }) => slug)).toContain("bijoy2unicode");

    expect(discoverProjects(projects, {
      query: "react native",
      filters: emptyProjectFilters,
    }).map(({ slug }) => slug)).toContain("smart-iptv-viewer");

    expect(discoverProjects(projects, {
      query: "community contribution",
      filters: emptyProjectFilters,
    }).map(({ authorship }) => authorship)).toEqual([
      "contribution",
      "contribution",
    ]);
  });

  /** Validates: Requirements 3.1, 3.2, 5.3 */
  it("combines authorship, category, technology, and maturity filters", () => {
    const results = discoverProjects(projects, {
      query: "",
      filters: {
        authorship: "authored",
        categories: ["bangla-computing"],
        technologies: ["TypeScript"],
        maturity: ["stable"],
      },
    });

    expect(results.map(({ slug }) => slug)).toEqual([
      "bijoy2unicode",
      "bangla-normalize",
    ]);
  });

  /** Validates: Requirements 5.3 */
  it("parses valid URL filters, rejects unknown values, and serializes canonical state", () => {
    const parameters = new URLSearchParams(
      "q=unicode&authorship=authored&category=bangla-computing&category=unknown&technology=TypeScript&maturity=stable&ref=portfolio",
    );
    const state = parseProjectDiscoveryParams(parameters, projects);

    expect(state).toEqual({
      query: "unicode",
      filters: {
        authorship: "authored",
        categories: ["bangla-computing"],
        technologies: ["TypeScript"],
        maturity: ["stable"],
      },
    });

    const serialized = serializeProjectDiscoveryState(
      state,
      new URLSearchParams("ref=portfolio&category=old"),
    );
    expect(serialized.get("ref")).toBe("portfolio");
    expect(serialized.getAll("category")).toEqual(["bangla-computing"]);
    expect(serialized.get("q")).toBe("unicode");
  });
});
