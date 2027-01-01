import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import type {
  AuthoredProjectInput,
  CaseStudyInput,
  CredentialInput,
  ResearchOutputInput,
} from "@/content/schemas";
import type { ContentRepositoryInput } from "@/content/validation";
import {
  ContentValidationError,
  validateContentRepository,
} from "@/content/validation";

const wordArbitrary = fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ]{0,24}$/u);
const slugPartArbitrary = fc.stringMatching(/^[a-z][a-z0-9]{0,9}$/u);
const slugArbitrary = fc
  .array(slugPartArbitrary, { minLength: 1, maxLength: 3 })
  .map((parts) => parts.join("-"));
const httpsUrlArbitrary = fc
  .tuple(slugPartArbitrary, slugArbitrary)
  .map(([host, path]) => `https://${host}.example.com/${path}`);
const mailtoUrlArbitrary = slugPartArbitrary.map(
  (localPart) => `mailto:${localPart}@example.com`,
);
const invalidUrlArbitrary = fc.constantFrom(
  "http://example.com/evidence",
  "ftp://example.com/evidence",
  "javascript:alert(1)",
);

const projectMaturityArbitrary = fc.constantFrom(
  "active" as const,
  "stable" as const,
  "experimental" as const,
  "work-in-progress" as const,
  "archived" as const,
);
const researchStatusArbitrary = fc.constantFrom(
  "published" as const,
  "ongoing" as const,
  "in-preparation" as const,
);
const evidenceKindArbitrary = fc.constantFrom(
  "repository" as const,
  "live" as const,
  "package" as const,
  "publication" as const,
  "credential" as const,
  "profile" as const,
  "article" as const,
);

const generatedContentArbitrary = fc
  .record({
    slugs: fc.uniqueArray(slugArbitrary, { minLength: 3, maxLength: 3 }),
    projectTitle: wordArbitrary,
    projectSummary: wordArbitrary,
    caseContext: wordArbitrary,
    caseProblem: wordArbitrary,
    caseRole: wordArbitrary,
    researchTitle: wordArbitrary,
    researchSummary: wordArbitrary,
    credentialTitle: wordArbitrary,
    issuer: wordArbitrary,
    technology: wordArbitrary,
    projectMaturity: projectMaturityArbitrary,
    researchStatus: researchStatusArbitrary,
    evidenceKind: evidenceKindArbitrary,
    httpsUrl: httpsUrlArbitrary,
    mailtoUrl: mailtoUrlArbitrary,
    invalidUrl: invalidUrlArbitrary,
    year: fc.integer({ min: 1900, max: 2100 }),
  })
  .map((generated) => {
    const [projectSlug, researchSlug, credentialSlug] = generated.slugs;

    const httpsEvidence = {
      label: "Public evidence",
      url: generated.httpsUrl,
      kind: generated.evidenceKind,
    };
    const mailtoEvidence = {
      label: "Contact evidence",
      url: generated.mailtoUrl,
      kind: generated.evidenceKind,
    };

    const project: AuthoredProjectInput = {
      slug: projectSlug,
      title: generated.projectTitle,
      summary: generated.projectSummary,
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: generated.projectMaturity,
      technologies: [generated.technology],
      topics: ["Tooling"],
      featured: true,
      evidence: [httpsEvidence],
    };

    const caseStudy: CaseStudyInput = {
      slug: projectSlug,
      projectSlug,
      context: generated.caseContext,
      problem: generated.caseProblem,
      role: generated.caseRole,
      constraints: ["Static deployment"],
      decisions: [
        {
          title: "Typed content",
          rationale: "Build-time validation catches invalid records.",
        },
      ],
      implementation: ["Validated the local content repository."],
      evidence: [mailtoEvidence],
      outcomes: [
        {
          statement: "The generated outcome retains public evidence.",
          evidence: httpsEvidence,
        },
      ],
    };

    const researchBase = {
      slug: researchSlug,
      title: generated.researchTitle,
      authors: ["Example Researcher"],
      year: generated.year,
      outputType: "Research output",
      summary: generated.researchSummary,
      evidence: [httpsEvidence],
    };
    const researchOutput: ResearchOutputInput =
      generated.researchStatus === "published"
        ? {
            ...researchBase,
            status: "published",
            publicationDate: `${generated.year.toString().padStart(4, "0")}-01-15`,
          }
        : {
            ...researchBase,
            status: generated.researchStatus,
          };

    const credential: CredentialInput = {
      slug: credentialSlug,
      title: generated.credentialTitle,
      issuer: generated.issuer,
      issueDate: "2024-06-30",
      verification: httpsEvidence,
    };

    const repository = {
      profileFacts: [],
      authoredProjects: [project],
      contributions: [],
      caseStudies: [caseStudy],
      researchOutputs: [researchOutput],
      journeyEntries: [],
      credentials: [credential],
      writing: [],
      socialLinks: [],
      navigation: [],
    } satisfies ContentRepositoryInput;

    return {
      repository,
      projectSlug,
      researchSlug,
      credentialSlug,
      invalidUrl: generated.invalidUrl,
    };
  });

type MutableRepository = {
  -readonly [Collection in keyof ContentRepositoryInput]: Array<
    ContentRepositoryInput[Collection][number]
  >;
};

type TestedCollection =
  | "authoredProjects"
  | "caseStudies"
  | "researchOutputs"
  | "credentials";

function cloneRepository(repository: ContentRepositoryInput): MutableRepository {
  return structuredClone(repository) as MutableRepository;
}

function firstRecord(
  repository: MutableRepository,
  collection: TestedCollection,
): Record<string, unknown> {
  return repository[collection][0] as unknown as Record<string, unknown>;
}

function expectActionableRejection(
  repository: ContentRepositoryInput,
  collection: TestedCollection,
  slug: string,
  field: string,
): void {
  let caught: unknown;

  try {
    validateContentRepository(repository);
  } catch (error) {
    caught = error;
  }

  expect(caught).toBeInstanceOf(ContentValidationError);
  const prefix = `[${collection}] slug "${slug}" field "${field}":`;
  expect(
    (caught as ContentValidationError).issues.some((issue) =>
      issue.startsWith(prefix),
    ),
  ).toBe(true);
}

function evidenceAt(record: Record<string, unknown>): Record<string, unknown> {
  return (record.evidence as Array<Record<string, unknown>>)[0];
}

describe("Property 2: Content-schema soundness", () => {
  // **Validates: Requirements 3.2, 3.4, 4.1, 4.2, 4.4, 10.1, 10.3, 10.4**
  it("accepts generated complete records and rejects every targeted invalid mutation", () => {
    fc.assert(
      fc.property(generatedContentArbitrary, (generated) => {
        expect(() =>
          validateContentRepository(generated.repository),
        ).not.toThrow();

        const requiredFields: ReadonlyArray<{
          collection: TestedCollection;
          slug: string;
          fields: readonly string[];
        }> = [
          {
            collection: "authoredProjects",
            slug: generated.projectSlug,
            fields: [
              "slug",
              "title",
              "summary",
              "authorship",
              "repositoryType",
              "category",
              "maturity",
              "technologies",
              "topics",
              "featured",
              "evidence",
            ],
          },
          {
            collection: "caseStudies",
            slug: generated.projectSlug,
            fields: [
              "slug",
              "projectSlug",
              "context",
              "problem",
              "role",
              "constraints",
              "decisions",
              "implementation",
              "evidence",
              "outcomes",
            ],
          },
          {
            collection: "researchOutputs",
            slug: generated.researchSlug,
            fields: [
              "slug",
              "title",
              "authors",
              "year",
              "outputType",
              "status",
              "summary",
              "evidence",
            ],
          },
          {
            collection: "credentials",
            slug: generated.credentialSlug,
            fields: ["slug", "title", "issuer", "issueDate"],
          },
        ];

        for (const target of requiredFields) {
          for (const field of target.fields) {
            const candidate = cloneRepository(generated.repository);
            delete firstRecord(candidate, target.collection)[field];
            expectActionableRejection(
              candidate,
              target.collection,
              field === "slug" ? "#1" : target.slug,
              field,
            );
          }
        }

        const invalidProjectStatus = cloneRepository(generated.repository);
        firstRecord(invalidProjectStatus, "authoredProjects").maturity =
          "retired";
        expectActionableRejection(
          invalidProjectStatus,
          "authoredProjects",
          generated.projectSlug,
          "maturity",
        );

        const invalidResearchStatus = cloneRepository(generated.repository);
        firstRecord(invalidResearchStatus, "researchOutputs").status =
          "accepted";
        expectActionableRejection(
          invalidResearchStatus,
          "researchOutputs",
          generated.researchSlug,
          "status",
        );

        const projectUrl = cloneRepository(generated.repository);
        evidenceAt(
          firstRecord(projectUrl, "authoredProjects"),
        ).url = generated.invalidUrl;
        expectActionableRejection(
          projectUrl,
          "authoredProjects",
          generated.projectSlug,
          "evidence.0.url",
        );

        const caseStudyUrl = cloneRepository(generated.repository);
        evidenceAt(
          firstRecord(caseStudyUrl, "caseStudies"),
        ).url = generated.invalidUrl;
        expectActionableRejection(
          caseStudyUrl,
          "caseStudies",
          generated.projectSlug,
          "evidence.0.url",
        );

        const outcomeUrl = cloneRepository(generated.repository);
        const outcomes = firstRecord(outcomeUrl, "caseStudies")
          .outcomes as Array<Record<string, unknown>>;
        (outcomes[0].evidence as Record<string, unknown>).url =
          generated.invalidUrl;
        expectActionableRejection(
          outcomeUrl,
          "caseStudies",
          generated.projectSlug,
          "outcomes.0.evidence.url",
        );

        const researchUrl = cloneRepository(generated.repository);
        evidenceAt(
          firstRecord(researchUrl, "researchOutputs"),
        ).url = generated.invalidUrl;
        expectActionableRejection(
          researchUrl,
          "researchOutputs",
          generated.researchSlug,
          "evidence.0.url",
        );

        const credentialUrl = cloneRepository(generated.repository);
        const verification = firstRecord(credentialUrl, "credentials")
          .verification as Record<string, unknown>;
        verification.url = generated.invalidUrl;
        expectActionableRejection(
          credentialUrl,
          "credentials",
          generated.credentialSlug,
          "verification.url",
        );

        const malformedSlugTargets: ReadonlyArray<{
          collection: TestedCollection;
          originalSlug: string;
        }> = [
          {
            collection: "authoredProjects",
            originalSlug: generated.projectSlug,
          },
          { collection: "caseStudies", originalSlug: generated.projectSlug },
          {
            collection: "researchOutputs",
            originalSlug: generated.researchSlug,
          },
          {
            collection: "credentials",
            originalSlug: generated.credentialSlug,
          },
        ];

        for (const target of malformedSlugTargets) {
          const candidate = cloneRepository(generated.repository);
          const malformedSlug = `${target.originalSlug}_invalid`;
          firstRecord(candidate, target.collection).slug = malformedSlug;
          expectActionableRejection(
            candidate,
            target.collection,
            malformedSlug,
            "slug",
          );
        }

        for (const target of malformedSlugTargets) {
          const candidate = cloneRepository(generated.repository);
          const collection = candidate[target.collection] as unknown[];
          collection.push(structuredClone(collection[0]));
          expectActionableRejection(
            candidate,
            target.collection,
            target.originalSlug,
            "slug",
          );
        }
      }),
      { numRuns: 100 },
    );
  });
});
