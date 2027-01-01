import type { AuthoredProject, Contribution } from "@/content";

export type ProjectRecord = AuthoredProject | Contribution;
export type ProjectAuthorship = ProjectRecord["authorship"];
export type ProjectCategory = ProjectRecord["category"][number];
export type ProjectMaturity = ProjectRecord["maturity"];

export type ProjectFilters = {
  authorship: "all" | ProjectAuthorship;
  categories: ProjectCategory[];
  technologies: string[];
  maturity: ProjectMaturity[];
};

export type ProjectDiscoveryState = {
  query: string;
  filters: ProjectFilters;
};

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  "bangla-computing": "Bangla computing",
  "developer-tools": "Developer tools",
  "full-stack": "Full stack",
  mobile: "Mobile and cross-platform",
  "applied-ai": "Applied AI",
  "research-tooling": "Research tooling",
};

export const projectMaturityLabels: Record<ProjectMaturity, string> = {
  active: "Active",
  stable: "Stable",
  experimental: "Experimental",
  "work-in-progress": "Work in progress",
  archived: "Archived",
};

const categoryValues = Object.keys(projectCategoryLabels) as ProjectCategory[];
const maturityValues = Object.keys(projectMaturityLabels) as ProjectMaturity[];
const knownParameterNames = [
  "q",
  "authorship",
  "category",
  "technology",
  "maturity",
] as const;

export const emptyProjectFilters: ProjectFilters = {
  authorship: "all",
  categories: [],
  technologies: [],
  maturity: [],
};

export function normalizeProjectQuery(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("en").trim().replace(/\s+/gu, " ");
}

function projectSectionTerms(project: ProjectRecord): string[] {
  return [
    "project catalog",
    "work",
    project.authorship === "authored"
      ? "authored work original project"
      : "community contribution public fork",
    `${project.repositoryType} repository`,
    projectMaturityLabels[project.maturity],
    ...project.category.map((category) => projectCategoryLabels[category]),
  ];
}

function phraseScore(field: string, query: string, scores: {
  exact: number;
  prefix: number;
  contains: number;
}): number {
  if (field === query) return scores.exact;
  if (field.startsWith(query)) return scores.prefix;
  if (field.includes(query)) return scores.contains;
  return 0;
}

/**
 * Scores one project while requiring every normalized query token to occur in
 * at least one searchable field. Exact and prefix title matches rank first.
 */
export function scoreProjectMatch(
  project: ProjectRecord,
  rawQuery: string,
): number | null {
  const query = normalizeProjectQuery(rawQuery);
  if (query === "") return 0;

  const title = normalizeProjectQuery(project.title);
  const summary = normalizeProjectQuery(project.summary);
  const technologies = project.technologies.map(normalizeProjectQuery);
  const topics = project.topics.map(normalizeProjectQuery);
  const sectionTerms = projectSectionTerms(project).map(normalizeProjectQuery);
  const searchableFields = [title, summary, ...technologies, ...topics, ...sectionTerms];
  const queryTokens = query.split(" ");

  if (!queryTokens.every((token) => searchableFields.some((field) => field.includes(token)))) {
    return null;
  }

  let score = phraseScore(title, query, {
    exact: 5_000,
    prefix: 3_000,
    contains: 2_000,
  });
  score += phraseScore(summary, query, { exact: 420, prefix: 380, contains: 340 });

  for (const technology of technologies) {
    score += phraseScore(technology, query, { exact: 600, prefix: 420, contains: 300 });
  }
  for (const topic of topics) {
    score += phraseScore(topic, query, { exact: 500, prefix: 360, contains: 250 });
  }
  for (const term of sectionTerms) {
    score += phraseScore(term, query, { exact: 300, prefix: 240, contains: 200 });
  }

  for (const token of queryTokens) {
    if (title.includes(token)) score += 100;
    if (summary.includes(token)) score += 40;
    if (technologies.some((technology) => technology.includes(token))) score += 80;
    if (topics.some((topic) => topic.includes(token))) score += 70;
    if (sectionTerms.some((term) => term.includes(token))) score += 30;
  }

  return score;
}

export function projectMatchesFilters(
  project: ProjectRecord,
  filters: ProjectFilters,
): boolean {
  if (filters.authorship !== "all" && project.authorship !== filters.authorship) {
    return false;
  }

  if (
    filters.categories.length > 0 &&
    !filters.categories.some((category) => project.category.includes(category))
  ) {
    return false;
  }

  const projectTechnologies = new Set(project.technologies.map(normalizeProjectQuery));
  if (
    filters.technologies.length > 0 &&
    !filters.technologies.some((technology) =>
      projectTechnologies.has(normalizeProjectQuery(technology)),
    )
  ) {
    return false;
  }

  return filters.maturity.length === 0 || filters.maturity.includes(project.maturity);
}

export function discoverProjects(
  projects: readonly ProjectRecord[],
  state: ProjectDiscoveryState,
): ProjectRecord[] {
  return projects
    .map((project, index) => ({
      index,
      project,
      score: scoreProjectMatch(project, state.query),
    }))
    .filter(
      (result): result is typeof result & { score: number } =>
        result.score !== null && projectMatchesFilters(result.project, state.filters),
    )
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(({ project }) => project);
}

export function getProjectFilterOptions(projects: readonly ProjectRecord[]) {
  const collator = new Intl.Collator("en", { sensitivity: "base" });

  return {
    categories: categoryValues.filter((category) =>
      projects.some((project) => project.category.includes(category)),
    ),
    technologies: [...new Set(projects.flatMap((project) => project.technologies))].sort(
      collator.compare,
    ),
    maturity: maturityValues.filter((maturity) =>
      projects.some((project) => project.maturity === maturity),
    ),
  };
}

function validValues<T extends string>(
  values: readonly string[],
  allowedValues: ReadonlySet<string>,
): T[] {
  return [...new Set(values.filter((value) => allowedValues.has(value)))] as T[];
}

export function parseProjectDiscoveryParams(
  parameters: URLSearchParams,
  projects: readonly ProjectRecord[],
): ProjectDiscoveryState {
  const options = getProjectFilterOptions(projects);
  const authorship = parameters.get("authorship");

  return {
    query: parameters.get("q") ?? "",
    filters: {
      authorship:
        authorship === "authored" || authorship === "contribution"
          ? authorship
          : "all",
      categories: validValues<ProjectCategory>(
        parameters.getAll("category"),
        new Set(options.categories),
      ),
      technologies: validValues(
        parameters.getAll("technology"),
        new Set(options.technologies),
      ),
      maturity: validValues<ProjectMaturity>(
        parameters.getAll("maturity"),
        new Set(options.maturity),
      ),
    },
  };
}

export function serializeProjectDiscoveryState(
  state: ProjectDiscoveryState,
  seed: URLSearchParams = new URLSearchParams(),
): URLSearchParams {
  const parameters = new URLSearchParams(seed);
  for (const parameterName of knownParameterNames) parameters.delete(parameterName);

  const query = state.query.trim();
  if (query !== "") parameters.set("q", query);
  if (state.filters.authorship !== "all") {
    parameters.set("authorship", state.filters.authorship);
  }
  for (const category of state.filters.categories) parameters.append("category", category);
  for (const technology of state.filters.technologies) {
    parameters.append("technology", technology);
  }
  for (const maturity of state.filters.maturity) parameters.append("maturity", maturity);

  return parameters;
}

export function hasProjectDiscoverySettings(state: ProjectDiscoveryState): boolean {
  return (
    normalizeProjectQuery(state.query) !== "" ||
    state.filters.authorship !== "all" ||
    state.filters.categories.length > 0 ||
    state.filters.technologies.length > 0 ||
    state.filters.maturity.length > 0
  );
}
