export type SearchDocumentKind =
  | "section"
  | "project"
  | "research"
  | "writing"
  | "credential";

export interface SearchDocument {
  id: string;
  kind: SearchDocumentKind;
  title: string;
  description: string;
  terms: string[];
  href: string;
}

export interface SearchResult {
  document: SearchDocument;
  score: number;
}

const searchDocumentKinds = new Set<SearchDocumentKind>([
  "section",
  "project",
  "research",
  "writing",
  "credential",
]);

export function normalizeSearchQuery(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .trim()
    .replace(/\s+/gu, " ");
}

function isSearchDocument(value: unknown): value is SearchDocument {
  if (typeof value !== "object" || value === null) return false;

  const document = value as Partial<SearchDocument>;
  return (
    typeof document.id === "string" &&
    document.id.trim() !== "" &&
    typeof document.kind === "string" &&
    searchDocumentKinds.has(document.kind as SearchDocumentKind) &&
    typeof document.title === "string" &&
    document.title.trim() !== "" &&
    typeof document.description === "string" &&
    Array.isArray(document.terms) &&
    document.terms.every((term) => typeof term === "string") &&
    typeof document.href === "string" &&
    document.href.startsWith("/") &&
    !document.href.startsWith("//")
  );
}

/**
 * Establishes the client-side index without allowing malformed enhancement data
 * to break persistent navigation or the server-rendered portfolio.
 */
export function initializeSearchDocuments(value: unknown): SearchDocument[] | null {
  if (!Array.isArray(value) || !value.every(isSearchDocument)) return null;

  const ids = new Set<string>();
  for (const document of value) {
    if (ids.has(document.id)) return null;
    ids.add(document.id);
  }

  return [...value];
}

function phraseScore(
  field: string,
  query: string,
  scores: { exact: number; prefix: number; contains: number },
): number {
  if (field === query) return scores.exact;
  if (field.startsWith(query)) return scores.prefix;
  if (field.includes(query)) return scores.contains;
  return 0;
}

export function scoreSearchDocument(
  document: SearchDocument,
  rawQuery: string,
): number | null {
  const query = normalizeSearchQuery(rawQuery);
  if (query === "") return 0;

  const title = normalizeSearchQuery(document.title);
  const description = normalizeSearchQuery(document.description);
  const terms = document.terms.map(normalizeSearchQuery);
  const fields = [title, description, ...terms];
  const tokens = query.split(" ");

  if (!tokens.every((token) => fields.some((field) => field.includes(token)))) {
    return null;
  }

  let score = phraseScore(title, query, {
    exact: 5_000,
    prefix: 3_000,
    contains: 2_000,
  });
  score += phraseScore(description, query, {
    exact: 500,
    prefix: 420,
    contains: 340,
  });

  for (const term of terms) {
    score += phraseScore(term, query, {
      exact: 700,
      prefix: 520,
      contains: 360,
    });
  }

  for (const token of tokens) {
    if (title.includes(token)) score += 120;
    if (description.includes(token)) score += 50;
    if (terms.some((term) => term.includes(token))) score += 80;
  }

  return score;
}

export function searchDocuments(
  documents: readonly SearchDocument[],
  rawQuery: string,
  limit = 12,
): SearchResult[] {
  return documents
    .map((document, index) => ({
      document,
      index,
      score: scoreSearchDocument(document, rawQuery),
    }))
    .filter(
      (result): result is typeof result & { score: number } =>
        result.score !== null,
    )
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, Math.max(0, limit))
    .map(({ document, score }) => ({ document, score }));
}
