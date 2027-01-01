import type { JourneyEntry } from "@/content";

export const journeyKindOrder = [
  "experience",
  "education",
  "credential",
  "achievement",
  "open-source",
] as const satisfies readonly JourneyEntry["kind"][];

export const journeyKindLabels = {
  experience: "Experience",
  education: "Education",
  credential: "Certification",
  achievement: "Achievement",
  "open-source": "Open-source milestone",
} as const satisfies Record<JourneyEntry["kind"], string>;

/**
 * Sorts newest first. Entries sharing a start date are ordered by kind, then
 * slug, so the chronology remains stable regardless of source-array order.
 */
export function sortJourneyEntries(
  entries: readonly JourneyEntry[],
): JourneyEntry[] {
  return [...entries].sort((left, right) => {
    const dateComparison = right.startDate.localeCompare(left.startDate);
    if (dateComparison !== 0) return dateComparison;

    const kindComparison =
      journeyKindOrder.indexOf(left.kind) - journeyKindOrder.indexOf(right.kind);
    if (kindComparison !== 0) return kindComparison;

    return left.slug.localeCompare(right.slug);
  });
}

export function formatPortfolioDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
