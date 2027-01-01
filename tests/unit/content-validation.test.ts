import { describe, expect, it } from "vitest";
import type { ContentRepositoryInput } from "@/content/validation";
import {
  ContentValidationError,
  validateContentRepository,
} from "@/content/validation";

const evidence = {
  label: "Repository",
  url: "https://github.com/example/project",
  kind: "repository" as const,
};

function validRepository(): ContentRepositoryInput {
  return {
    profileFacts: [
      {
        slug: "profile",
        name: "Example Person",
        handle: "example",
        headline: "Software engineer and researcher",
        summary: "Builds evidence-backed software.",
        contactStatement: "Bring a hard problem that needs a clear technical path.",
        location: "Dhaka, Bangladesh",
        availability: "Available for selected opportunities",
        remoteAvailability: "Available for remote work.",
        opportunityStatus: "Open to selected engineering opportunities.",
        email: "hello@example.com",
        resumePath: "/resume.pdf",
        specialties: ["Developer tools"],
      },
    ],
    authoredProjects: [
      {
        slug: "example-project",
        title: "Example Project",
        summary: "A concise, verified purpose.",
        authorship: "authored",
        repositoryType: "original",
        category: ["developer-tools"],
        maturity: "active",
        technologies: ["TypeScript"],
        topics: ["Tooling"],
        featured: true,
        evidence: [evidence],
      },
    ],
    contributions: [],
    caseStudies: [
      {
        slug: "example-project",
        projectSlug: "example-project",
        context: "The team needed a reliable tool.",
        problem: "The existing workflow was error-prone.",
        role: "Designed and implemented the tool.",
        constraints: ["Static deployment"],
        decisions: [
          {
            title: "Local-first data",
            rationale: "It keeps the core experience resilient.",
          },
        ],
        implementation: ["Added typed validation."],
        evidence: [evidence],
        outcomes: [
          {
            statement: "The verified release is publicly available.",
            evidence,
          },
        ],
      },
    ],
    researchOutputs: [
      {
        slug: "example-research",
        title: "Example Research",
        authors: ["Example Person"],
        year: 2025,
        outputType: "Preprint",
        status: "ongoing",
        summary: "An ongoing research effort.",
        evidence: [
          {
            label: "Research profile",
            url: "https://example.com/research",
            kind: "profile",
          },
        ],
      },
    ],
    journeyEntries: [
      {
        slug: "example-role",
        kind: "experience",
        title: "Software Engineer",
        startDate: "2024-01-01",
        summary: "Built developer tools.",
      },
    ],
    credentials: [
      {
        slug: "example-credential",
        title: "Example Credential",
        issuer: "Example Issuer",
        issueDate: "2024-06-30",
        verification: {
          label: "Verify credential",
          url: "https://example.com/credentials/123",
          kind: "credential",
        },
      },
    ],
    writing: [
      {
        slug: "example-article",
        title: "Example Article",
        summary: "A technical article.",
        topics: ["TypeScript"],
        status: "published",
        publicationDate: "2025-01-15",
        evidence: [
          {
            label: "Read article",
            url: "https://example.com/articles/example",
            kind: "article",
          },
        ],
      },
    ],
    socialLinks: [
      {
        slug: "github",
        label: "GitHub",
        platform: "github",
        url: "https://github.com/example",
      },
    ],
    navigation: [
      { slug: "work", label: "Work", href: "/work", order: 1 },
    ],
  };
}

describe("content validation", () => {
  it("accepts complete, evidence-linked records and applies defaults", () => {
    const repository = validateContentRepository(validRepository());

    expect(repository.caseStudies[0]?.media).toEqual([]);
    expect(repository.researchOutputs[0]?.status).toBe("ongoing");
  });

  it("reports malformed URLs with collection, slug, and field", () => {
    const repository = validRepository();
    repository.authoredProjects = [
      {
        ...repository.authoredProjects[0],
        evidence: [{ ...evidence, url: "javascript:alert(1)" }],
      },
    ];

    expect(() => validateContentRepository(repository)).toThrowError(
      expect.objectContaining({
        message: expect.stringContaining(
          '[authoredProjects] slug "example-project" field "evidence.0.url"',
        ),
      }),
    );
  });

  it("rejects duplicate work slugs across authored work and contributions", () => {
    const repository = validRepository();
    repository.contributions = [
      {
        ...repository.authoredProjects[0],
        authorship: "contribution",
        repositoryType: "fork",
      },
    ];

    expect(() => validateContentRepository(repository)).toThrowError(
      /\[contributions\] slug "example-project" field "slug": Duplicate slug/u,
    );
  });

  it("rejects invalid dates and incomplete Case Studies", () => {
    const repository = validRepository();
    repository.credentials = [
      {
        ...repository.credentials[0],
        issueDate: "2025-02-30",
      },
    ];
    repository.caseStudies = [
      {
        ...repository.caseStudies[0],
        decisions: [],
      },
    ];

    try {
      validateContentRepository(repository);
      throw new Error("Expected validation to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ContentValidationError);
      expect((error as Error).message).toContain(
        '[credentials] slug "example-credential" field "issueDate"',
      );
      expect((error as Error).message).toContain(
        '[caseStudies] slug "example-project" field "decisions"',
      );
    }
  });

  it("rejects publication fields that imply publication for ongoing research", () => {
    const repository = validRepository();
    repository.researchOutputs = [
      {
        ...repository.researchOutputs[0],
        publicationDate: "2025-01-01",
      } as (typeof repository.researchOutputs)[number],
    ];

    expect(() => validateContentRepository(repository)).toThrowError(
      /\[researchOutputs\] slug "example-research" field "\$record"/u,
    );
  });

  it("rejects sensitive query parameters from public evidence URLs", () => {
    const repository = validRepository();
    repository.authoredProjects = [
      {
        ...repository.authoredProjects[0],
        evidence: [
          {
            ...evidence,
            url: "https://example.com/repository?access_token=private",
          },
        ],
      },
    ];

    expect(() => validateContentRepository(repository)).toThrowError(
      /sensitive query parameter "access_token"/u,
    );
  });
});
