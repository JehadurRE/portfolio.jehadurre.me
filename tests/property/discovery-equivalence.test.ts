import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { EvidenceLink } from "@/content/schemas";
import {
  discoverProjects,
  normalizeProjectQuery,
  type ProjectCategory,
  type ProjectDiscoveryState,
  type ProjectFilters,
  type ProjectMaturity,
  type ProjectRecord,
} from "@/lib/project-discovery";

const categoryValues: readonly ProjectCategory[] = [
  "bangla-computing",
  "developer-tools",
  "full-stack",
  "mobile",
  "applied-ai",
  "research-tooling",
];

const maturityValues: readonly ProjectMaturity[] = [
  "active",
  "stable",
  "experimental",
  "work-in-progress",
  "archived",
];

const categoryLabels: Record<ProjectCategory, string> = {
  "bangla-computing": "bangla computing",
  "developer-tools": "developer tools",
  "full-stack": "full stack",
  mobile: "mobile and cross-platform",
  "applied-ai": "applied ai",
  "research-tooling": "research tooling",
};

const maturityLabels: Record<ProjectMaturity, string> = {
  active: "active",
  stable: "stable",
  experimental: "experimental",
  "work-in-progress": "work in progress",
  archived: "archived",
};

const wordArbitrary = fc.stringMatching(/^[a-z][a-z0-9]{0,9}$/u);
const phraseArbitrary = fc
  .array(wordArbitrary, { minLength: 1, maxLength: 4 })
  .map((words) => words.join(" "));
const slugArbitrary = fc
  .array(wordArbitrary, { minLength: 1, maxLength: 3 })
  .map((parts) => parts.join("-"));
const categoryArbitrary = fc.constantFrom(...categoryValues);
const maturityArbitrary = fc.constantFrom(...maturityValues);

const evidenceArbitrary = slugArbitrary.map(
  (slug): EvidenceLink => ({
    label: `evidence ${slug}`,
    url: `https://evidence.example/${slug}`,
    kind: "repository",
  }),
);

const projectBaseArbitrary = fc.record({
  slug: slugArbitrary,
  title: phraseArbitrary,
  summary: phraseArbitrary,
  category: fc.uniqueArray(categoryArbitrary, { minLength: 1, maxLength: 3 }),
  maturity: maturityArbitrary,
  technologies: fc.uniqueArray(phraseArbitrary, { minLength: 1, maxLength: 4 }),
  topics: fc.uniqueArray(phraseArbitrary, { minLength: 1, maxLength: 4 }),
  featured: fc.boolean(),
  evidence: fc.array(evidenceArbitrary, { minLength: 1, maxLength: 2 }),
});

const authoredProjectArbitrary: fc.Arbitrary<ProjectRecord> = projectBaseArbitrary
  .chain((project) =>
    fc.constantFrom("original" as const, "template" as const).map(
      (repositoryType): ProjectRecord => ({
        ...project,
        authorship: "authored",
        repositoryType,
      }),
    ),
  );

const contributionArbitrary: fc.Arbitrary<ProjectRecord> = projectBaseArbitrary
  .chain((project) =>
    fc
      .constantFrom("original" as const, "fork" as const, "mirror" as const, "template" as const)
      .map(
        (repositoryType): ProjectRecord => ({
          ...project,
          authorship: "contribution",
          repositoryType,
        }),
      ),
  );

const projectCollectionArbitrary = fc.uniqueArray(
  fc.oneof(authoredProjectArbitrary, contributionArbitrary),
  {
    minLength: 0,
    maxLength: 12,
    selector: (project) => project.slug,
  },
);

function referenceNormalize(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("en").trim().replace(/\s+/gu, " ");
}

function referenceSearchFields(project: ProjectRecord): string[] {
  return [
    project.title,
    project.summary,
    ...project.technologies,
    ...project.topics,
    "project catalog",
    "work",
    project.authorship === "authored"
      ? "authored work original project"
      : "community contribution public fork",
    `${project.repositoryType} repository`,
    maturityLabels[project.maturity],
    ...project.category.map((category) => categoryLabels[category]),
  ].map(referenceNormalize);
}

function referenceMatchesQuery(project: ProjectRecord, query: string): boolean {
  if (query === "") return true;

  const fields = referenceSearchFields(project);
  return query
    .split(" ")
    .every((token) => fields.some((field) => field.includes(token)));
}

function referenceMatchesFilters(
  project: ProjectRecord,
  filters: ProjectFilters,
): boolean {
  const authorshipMatches =
    filters.authorship === "all" || project.authorship === filters.authorship;
  const categoryMatches =
    filters.categories.length === 0 ||
    filters.categories.some((category) => project.category.includes(category));
  const projectTechnologies = project.technologies.map(referenceNormalize);
  const technologyMatches =
    filters.technologies.length === 0 ||
    filters.technologies.some((technology) =>
      projectTechnologies.includes(referenceNormalize(technology)),
    );
  const maturityMatches =
    filters.maturity.length === 0 || filters.maturity.includes(project.maturity);

  return authorshipMatches && categoryMatches && technologyMatches && maturityMatches;
}

function referenceDiscoverProjects(
  projects: readonly ProjectRecord[],
  state: ProjectDiscoveryState,
): ProjectRecord[] {
  return projects.filter(
    (project) =>
      referenceMatchesQuery(project, state.query) &&
      referenceMatchesFilters(project, state.filters),
  );
}

function normalizedQueryArbitrary(
  projects: readonly ProjectRecord[],
): fc.Arbitrary<string> {
  const searchableFields = projects.flatMap(referenceSearchFields);
  const searchableTokens = searchableFields.flatMap((field) => field.split(" "));
  const generatedQuery = phraseArbitrary.map(referenceNormalize);

  if (searchableFields.length === 0) {
    return fc.oneof(fc.constant(""), generatedQuery);
  }

  return fc.oneof(
    fc.constant(""),
    fc.constantFrom(...searchableFields),
    fc.constantFrom(...searchableTokens),
    fc
      .array(fc.constantFrom(...searchableTokens), { minLength: 1, maxLength: 3 })
      .map((tokens) => referenceNormalize(tokens.join(" "))),
    generatedQuery,
  );
}

function filtersArbitrary(
  projects: readonly ProjectRecord[],
): fc.Arbitrary<ProjectFilters> {
  const technologies = [
    ...new Set(projects.flatMap((project) => project.technologies)),
  ];

  return fc.record({
    authorship: fc.constantFrom("all" as const, "authored" as const, "contribution" as const),
    categories: fc.subarray(categoryValues),
    technologies:
      technologies.length === 0
        ? fc.constant([])
        : fc.subarray(technologies),
    maturity: fc.subarray(maturityValues),
  });
}

const discoveryScenarioArbitrary = projectCollectionArbitrary.chain((projects) =>
  fc.record({
    projects: fc.constant(projects),
    query: normalizedQueryArbitrary(projects),
    filters: filtersArbitrary(projects),
  }),
);

describe("Property 3: Discovery equivalence", () => {
  // **Validates: Requirements 5.2, 5.3**
  it("returns all and only reference matches with an accurate result count", () => {
    fc.assert(
      fc.property(discoveryScenarioArbitrary, ({ projects, query, filters }) => {
        expect(query).toBe(normalizeProjectQuery(query));

        const state = { query, filters } satisfies ProjectDiscoveryState;
        const actualResults = discoverProjects(projects, state);
        const referenceResults = referenceDiscoverProjects(projects, state);
        const actualSlugs = actualResults.map((project) => project.slug).sort();
        const referenceSlugs = referenceResults
          .map((project) => project.slug)
          .sort();

        expect(actualSlugs).toEqual(referenceSlugs);
        expect(actualResults).toHaveLength(referenceResults.length);
      }),
      { numRuns: 100 },
    );
  });
});
