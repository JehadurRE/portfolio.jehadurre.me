import { describe, expect, it } from "vitest";
import { contentRepository } from "@/content";
import { buildSearchIndex, searchIndex } from "@/content/search-index";
import {
  initializeSearchDocuments,
  normalizeSearchQuery,
  searchDocuments,
} from "@/lib/search";

describe("static portfolio search index", () => {
  /** Validates: Requirements 5.2, 5.7 */
  it("indexes sections, projects, research, writing, and credentials with direct destinations", () => {
    const repositoryWithCredential = {
      ...contentRepository,
      credentials: [
        {
          slug: "example-credential",
          title: "Example credential",
          issuer: "Example issuer",
          issueDate: "2026-01-01",
          credentialId: "EX-123",
        },
      ],
    };
    const documents = buildSearchIndex(repositoryWithCredential);

    expect(new Set(documents.map(({ kind }) => kind))).toEqual(
      new Set(["section", "project", "research", "writing", "credential"]),
    );
    expect(documents.every(({ href }) => href.startsWith("/"))).toBe(true);
    expect(documents.find(({ id }) => id === "project:bijoy2unicode")).toMatchObject({
      href: "/work/bijoy2unicode",
      terms: expect.arrayContaining(["TypeScript", "Unicode"]),
    });
    expect(documents.find(({ id }) => id === "credential:example-credential")).toMatchObject({
      description: "Example issuer, issued 2026-01-01",
      terms: expect.arrayContaining(["Example issuer", "EX-123"]),
    });
  });

  /** Validates: Requirement 5.2 */
  it("normalizes queries and searches titles, descriptions, technologies, topics, and section names", () => {
    expect(normalizeSearchQuery("  TYPEscript\n Unicode ")).toBe(
      "typescript unicode",
    );

    expect(searchDocuments(searchIndex, "document conversion")[0]?.document.id).toBe(
      "project:bijoy2unicode",
    );
    expect(
      searchDocuments(searchIndex, "MCP signed webhooks").map(
        ({ document }) => document.id,
      ),
    ).toContain("project:relaywire");
    expect(searchDocuments(searchIndex, "professional journey")[0]?.document.id).toBe(
      "section:journey",
    );
  });

  /** Validates: Requirements 5.2, 7.5 */
  it("ranks exact titles first and rejects malformed initialization data", () => {
    const results = searchDocuments(searchIndex, "Research");
    expect(results[0]?.document.id).toBe("section:research");

    expect(initializeSearchDocuments(searchIndex)).toHaveLength(searchIndex.length);
    expect(
      initializeSearchDocuments([
        ...searchIndex,
        { ...searchIndex[0], id: searchIndex[1].id },
      ]),
    ).toBeNull();
    expect(
      initializeSearchDocuments([{ title: "Missing required fields" }]),
    ).toBeNull();
  });
});
