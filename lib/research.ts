import type { ResearchOutput } from "@/content";

export const researchStatusLabels = {
  published: "Published",
  ongoing: "Ongoing research",
  "in-preparation": "In preparation",
} as const satisfies Record<ResearchOutput["status"], string>;

export function researchVenueLabel(output: ResearchOutput): string {
  if (output.venue) return output.venue;

  switch (output.status) {
    case "published":
      return "Unavailable — no publication venue is publicly verified";
    case "ongoing":
      return "Unavailable — work is ongoing";
    case "in-preparation":
      return "Unavailable — work is in preparation";
  }
}

export function publishedResearchJsonLd(output: ResearchOutput, url: string) {
  if (output.status !== "published") return null;

  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    name: output.title,
    headline: output.title,
    description: output.summary,
    author: output.authors.map((name) => ({
      "@type": "Person",
      name,
    })),
    ...(output.publicationDate
      ? { datePublished: output.publicationDate }
      : {}),
    ...(output.venue
      ? {
          isPartOf: {
            "@type": "Book",
            name: output.venue,
          },
        }
      : {}),
    genre: output.outputType,
    mainEntityOfPage: url,
    sameAs: output.evidence.map(({ url: evidenceUrl }) => evidenceUrl),
    url,
  };
}

export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replace(/</gu, "\\u003c");
}
