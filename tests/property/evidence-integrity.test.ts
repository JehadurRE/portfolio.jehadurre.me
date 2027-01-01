import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { evidenceLinkSchema, type EvidenceLink } from "@/content/schemas";
import {
  ContentValidationError,
  validateContentRepository,
  type ContentRepositoryInput,
} from "@/content/validation";

const claimWordArbitrary = fc.constantFrom(
  "built",
  "released",
  "processed",
  "validated",
  "documented",
  "maintained",
  "converted",
  "published",
  "supported",
  "delivered",
);

const claimArbitrary = fc
  .array(claimWordArbitrary, { minLength: 2, maxLength: 6 })
  .map((words) => `${words.join(" ")} verified work`);

const slugPartArbitrary = fc.stringMatching(/^[a-z][a-z0-9]{0,11}$/u);
const slugArbitrary = fc
  .array(slugPartArbitrary, { minLength: 1, maxLength: 3 })
  .map((parts) => parts.join("-"));

const evidenceKindArbitrary = fc.constantFrom<EvidenceLink["kind"]>(
  "repository",
  "live",
  "package",
  "publication",
  "credential",
  "profile",
  "article",
);

const evidenceArbitrary = fc
  .tuple(slugArbitrary, slugPartArbitrary, evidenceKindArbitrary)
  .map(
    ([slug, path, kind]): EvidenceLink => ({
      label: `Evidence for ${slug}`,
      url: `https://evidence.example/${slug}/${path}`,
      kind,
    }),
  );

const generatedClaimArbitrary = fc.record({
  slug: slugArbitrary,
  claim: claimArbitrary,
  quantity: fc.integer({ min: 0, max: 1_000_000 }),
  unit: fc.constantFrom(
    "releases",
    "documents",
    "packages",
    "contributors",
    "downloads",
  ),
  projectEvidence: evidenceArbitrary,
  outcomeEvidence: evidenceArbitrary,
});

type GeneratedClaim =
  typeof generatedClaimArbitrary extends fc.Arbitrary<infer Value>
    ? Value
    : never;
type EvidenceMutation =
  | "remove-project-evidence"
  | "remove-outcome-evidence"
  | "malform-outcome-url"
  | "empty-outcome-label";

const evidenceMutationArbitrary = fc.constantFrom<EvidenceMutation>(
  "remove-project-evidence",
  "remove-outcome-evidence",
  "malform-outcome-url",
  "empty-outcome-label",
);

function repositoryFor(generated: GeneratedClaim): ContentRepositoryInput {
  const quantitativeStatement = `${generated.claim}: ${generated.quantity} ${generated.unit}.`;

  return {
    profileFacts: [],
    authoredProjects: [
      {
        slug: generated.slug,
        title: `Project ${generated.slug}`,
        summary: generated.claim,
        authorship: "authored",
        repositoryType: "original",
        category: ["developer-tools"],
        maturity: "active",
        technologies: ["TypeScript"],
        topics: ["Evidence integrity"],
        featured: true,
        evidence: [generated.projectEvidence],
      },
    ],
    contributions: [],
    caseStudies: [
      {
        slug: generated.slug,
        projectSlug: generated.slug,
        context: "A public project needed evidence-backed documentation.",
        problem: "Unsupported claims could otherwise reach the portfolio.",
        role: "Implemented and verified the documented work.",
        constraints: ["Only public evidence may support outcomes."],
        decisions: [
          {
            title: "Require evidence",
            rationale: "Every outcome must remain traceable to a public source.",
          },
        ],
        implementation: ["Validated evidence before exposing content."],
        evidence: [generated.projectEvidence],
        outcomes: [
          {
            statement: quantitativeStatement,
            evidence: generated.outcomeEvidence,
          },
        ],
        media: [],
      },
    ],
    researchOutputs: [],
    journeyEntries: [],
    credentials: [],
    writing: [],
    socialLinks: [],
    navigation: [],
  };
}

function mutateEvidence(
  repository: ContentRepositoryInput,
  mutation: EvidenceMutation,
): ContentRepositoryInput {
  const project = repository.authoredProjects[0];
  const caseStudy = repository.caseStudies[0];
  const outcome = caseStudy?.outcomes[0];

  if (!project || !caseStudy || !outcome) {
    throw new Error("The generated repository must include one Project outcome");
  }

  if (mutation === "remove-project-evidence") {
    return {
      ...repository,
      authoredProjects: [{ ...project, evidence: [] }],
    };
  }

  if (mutation === "remove-outcome-evidence") {
    const unsupportedOutcome = { ...outcome } as Record<string, unknown>;
    delete unsupportedOutcome.evidence;

    return {
      ...repository,
      caseStudies: [
        {
          ...caseStudy,
          outcomes: [unsupportedOutcome],
        } as (typeof repository.caseStudies)[number],
      ],
    };
  }

  return {
    ...repository,
    caseStudies: [
      {
        ...caseStudy,
        outcomes: [
          {
            ...outcome,
            evidence: {
              ...outcome.evidence,
              ...(mutation === "malform-outcome-url"
                ? { url: "http://unsupported.example/evidence" }
                : { label: "" }),
            },
          },
        ],
      },
    ],
  };
}

// **Validates: Requirements 1.5, 1.6**
describe("Property 1: Evidence integrity", () => {
  it("accepts only evidence-backed claims and rejects evidence mutations", () => {
    fc.assert(
      fc.property(
        generatedClaimArbitrary,
        evidenceMutationArbitrary,
        (generated, mutation) => {
          const repository = repositoryFor(generated);
          const accepted = validateContentRepository(repository);

          for (const project of accepted.authoredProjects) {
            expect(project.evidence.length).toBeGreaterThan(0);
            expect(
              project.evidence.every(
                (evidence) => evidenceLinkSchema.safeParse(evidence).success,
              ),
            ).toBe(true);
          }

          for (const caseStudy of accepted.caseStudies) {
            for (const outcome of caseStudy.outcomes) {
              expect(outcome.statement).toMatch(/\d/u);
              expect(evidenceLinkSchema.safeParse(outcome.evidence).success).toBe(
                true,
              );
            }
          }

          const unsupportedRepository = mutateEvidence(repository, mutation);
          expect(() =>
            validateContentRepository(unsupportedRepository),
          ).toThrow(ContentValidationError);
        },
      ),
      { numRuns: 100 },
    );
  });
});
