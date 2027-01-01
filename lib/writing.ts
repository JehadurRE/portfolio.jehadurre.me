import type { Writing } from "@/content";

export const writingStatusLabels = {
  published: "Published",
  "in-preparation": "In preparation",
} as const satisfies Record<Writing["status"], string>;

export function sortWritingEntries(entries: readonly Writing[]): Writing[] {
  return [...entries].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status === "published" ? -1 : 1;
    }

    if (left.status === "published" && right.status === "published") {
      const dateComparison = right.publicationDate.localeCompare(
        left.publicationDate,
      );
      if (dateComparison !== 0) return dateComparison;
    }

    return left.slug.localeCompare(right.slug);
  });
}

export function getWritingEntry(
  entries: readonly Writing[],
  slug: string,
): Writing | undefined {
  return entries.find((entry) => entry.slug === slug);
}

export function getWritingSourceUrl(entry: Writing): string | undefined {
  return entry.evidence?.find(({ kind }) => kind === "article")?.url;
}

export function publishedWritingJsonLd(
  entry: Writing,
  authorName: string,
  canonicalUrl: string,
) {
  if (entry.status !== "published") return null;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    author: {
      "@type": "Person",
      name: authorName,
    },
    datePublished: entry.publicationDate,
    description: entry.summary,
    headline: entry.title,
    keywords: entry.topics,
    mainEntityOfPage: canonicalUrl,
    name: entry.title,
    sameAs: entry.evidence.map(({ url }) => url),
    url: canonicalUrl,
  };
}

export function serializeWritingJsonLd(value: object): string {
  return JSON.stringify(value).replace(/</gu, "\\u003c");
}
