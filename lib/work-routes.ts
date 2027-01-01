import {
  contentRepository,
  type AuthoredProject,
  type CaseStudy,
  type Contribution,
} from "@/content";

export type WorkProject = AuthoredProject | Contribution;

export type WorkEntry = {
  project: WorkProject;
  caseStudy?: CaseStudy;
};

export const maturityLabels = {
  active: "Active",
  stable: "Stable",
  experimental: "Experimental",
  "work-in-progress": "Work in progress",
  archived: "Archived",
} as const;

export function formatWorkLabel(value: string): string {
  return value
    .replaceAll("-", " ")
    .replace(/^./u, (character) => character.toUpperCase());
}

export function getWorkEntries(): WorkEntry[] {
  const caseStudyByProject = new Map(
    contentRepository.caseStudies.map((caseStudy) => [
      caseStudy.projectSlug,
      caseStudy,
    ]),
  );

  return [
    ...contentRepository.authoredProjects,
    ...contentRepository.contributions,
  ].map((project) => ({
    project,
    caseStudy: caseStudyByProject.get(project.slug),
  }));
}

export function getWorkEntry(slug: string): WorkEntry | undefined {
  return getWorkEntries().find(({ project }) => project.slug === slug);
}

export function getRelatedWork(slug: string, limit = 3): WorkEntry[] {
  const current = getWorkEntry(slug);
  if (!current || limit <= 0) return [];

  const currentCategories = new Set(current.project.category);
  const currentIndex = getWorkEntries().findIndex(
    ({ project }) => project.slug === slug,
  );

  return getWorkEntries()
    .filter(({ project }) => project.slug !== slug)
    .map((entry, index) => ({
      entry,
      index,
      sharedCategories: entry.project.category.filter((category) =>
        currentCategories.has(category),
      ).length,
      sameAuthorship:
        entry.project.authorship === current.project.authorship ? 1 : 0,
      distance: Math.abs(index - currentIndex),
    }))
    .sort(
      (left, right) =>
        right.sharedCategories - left.sharedCategories ||
        right.sameAuthorship - left.sameAuthorship ||
        left.distance - right.distance ||
        left.index - right.index,
    )
    .slice(0, limit)
    .map(({ entry }) => entry);
}
