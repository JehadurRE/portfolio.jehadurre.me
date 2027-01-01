import { z } from "zod";
import {
  authoredProjectSchema,
  caseStudySchema,
  contributionSchema,
  credentialSchema,
  journeyEntrySchema,
  navigationItemSchema,
  profileFactsSchema,
  researchOutputSchema,
  socialLinkSchema,
  writingSchema,
  type AuthoredProject,
  type AuthoredProjectInput,
  type CaseStudy,
  type CaseStudyInput,
  type Contribution,
  type ContributionInput,
  type Credential,
  type CredentialInput,
  type JourneyEntry,
  type JourneyEntryInput,
  type NavigationItem,
  type NavigationItemInput,
  type ProfileFacts,
  type ProfileFactsInput,
  type ResearchOutput,
  type ResearchOutputInput,
  type SocialLink,
  type SocialLinkInput,
  type Writing,
  type WritingInput,
} from "./schemas";

export type ContentRepositoryInput = {
  profileFacts: readonly ProfileFactsInput[];
  authoredProjects: readonly AuthoredProjectInput[];
  contributions: readonly ContributionInput[];
  caseStudies: readonly CaseStudyInput[];
  researchOutputs: readonly ResearchOutputInput[];
  journeyEntries: readonly JourneyEntryInput[];
  credentials: readonly CredentialInput[];
  writing: readonly WritingInput[];
  socialLinks: readonly SocialLinkInput[];
  navigation: readonly NavigationItemInput[];
};

export type ContentRepository = {
  profileFacts: ProfileFacts[];
  authoredProjects: AuthoredProject[];
  contributions: Contribution[];
  caseStudies: CaseStudy[];
  researchOutputs: ResearchOutput[];
  journeyEntries: JourneyEntry[];
  credentials: Credential[];
  writing: Writing[];
  socialLinks: SocialLink[];
  navigation: NavigationItem[];
};

export class ContentValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Content validation failed:\n${issues.map((issue) => `- ${issue}`).join("\n")}`);
    this.name = "ContentValidationError";
    this.issues = issues;
  }
}

type SluggedRecord = { slug?: unknown };

function recordSlug(record: unknown, index: number): string {
  if (
    typeof record === "object" &&
    record !== null &&
    typeof (record as SluggedRecord).slug === "string" &&
    (record as SluggedRecord).slug !== ""
  ) {
    return (record as SluggedRecord).slug as string;
  }

  return `#${index + 1}`;
}

function issueField(issue: z.core.$ZodIssue): string {
  return issue.path.length > 0 ? issue.path.map(String).join(".") : "$record";
}

function parseCollection<TSchema extends z.ZodType>(
  collection: string,
  schema: TSchema,
  records: readonly unknown[],
  issues: string[],
): z.output<TSchema>[] {
  return records.flatMap((record, index) => {
    const result = schema.safeParse(record);
    if (result.success) return [result.data];

    const slug = recordSlug(record, index);
    for (const issue of result.error.issues) {
      issues.push(
        `[${collection}] slug "${slug}" field "${issueField(issue)}": ${issue.message}`,
      );
    }
    return [];
  });
}

function validateUniqueSlugs(
  collections: ReadonlyArray<{
    name: string;
    records: readonly { slug: string }[];
  }>,
  routeNamespace: string,
  issues: string[],
): void {
  const seen = new Map<string, string>();

  for (const collection of collections) {
    for (const record of collection.records) {
      const previousCollection = seen.get(record.slug);
      if (previousCollection) {
        issues.push(
          `[${collection.name}] slug "${record.slug}" field "slug": Duplicate slug in ${routeNamespace} namespace; first used by ${previousCollection}`,
        );
      } else {
        seen.set(record.slug, collection.name);
      }
    }
  }
}

export function validateContentRepository(
  input: ContentRepositoryInput,
): ContentRepository {
  const issues: string[] = [];

  const profileFacts = parseCollection(
    "profileFacts",
    profileFactsSchema,
    input.profileFacts,
    issues,
  );
  const authoredProjects = parseCollection(
    "authoredProjects",
    authoredProjectSchema,
    input.authoredProjects,
    issues,
  );
  const contributions = parseCollection(
    "contributions",
    contributionSchema,
    input.contributions,
    issues,
  );
  const caseStudies = parseCollection(
    "caseStudies",
    caseStudySchema,
    input.caseStudies,
    issues,
  );
  const researchOutputs = parseCollection(
    "researchOutputs",
    researchOutputSchema,
    input.researchOutputs,
    issues,
  );
  const journeyEntries = parseCollection(
    "journeyEntries",
    journeyEntrySchema,
    input.journeyEntries,
    issues,
  );
  const credentials = parseCollection(
    "credentials",
    credentialSchema,
    input.credentials,
    issues,
  );
  const writing = parseCollection("writing", writingSchema, input.writing, issues);
  const socialLinks = parseCollection(
    "socialLinks",
    socialLinkSchema,
    input.socialLinks,
    issues,
  );
  const navigation = parseCollection(
    "navigation",
    navigationItemSchema,
    input.navigation,
    issues,
  );

  if (profileFacts.length > 1) {
    issues.push(
      `[profileFacts] slug "profile" field "slug": Only one profile record is allowed`,
    );
  }

  validateUniqueSlugs(
    [
      { name: "authoredProjects", records: authoredProjects },
      { name: "contributions", records: contributions },
    ],
    "work routes",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "caseStudies", records: caseStudies }],
    "Case Study",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "researchOutputs", records: researchOutputs }],
    "research routes",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "journeyEntries", records: journeyEntries }],
    "journey",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "credentials", records: credentials }],
    "credential",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "writing", records: writing }],
    "writing routes",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "socialLinks", records: socialLinks }],
    "social links",
    issues,
  );
  validateUniqueSlugs(
    [{ name: "navigation", records: navigation }],
    "navigation",
    issues,
  );

  const authoredSlugs = new Set(authoredProjects.map((project) => project.slug));
  for (const caseStudy of caseStudies) {
    if (caseStudy.slug !== caseStudy.projectSlug) {
      issues.push(
        `[caseStudies] slug "${caseStudy.slug}" field "projectSlug": Must match the Case Study slug used by its work route`,
      );
    }
    if (!authoredSlugs.has(caseStudy.projectSlug)) {
      issues.push(
        `[caseStudies] slug "${caseStudy.slug}" field "projectSlug": No authored Project uses slug "${caseStudy.projectSlug}"`,
      );
    }
  }

  if (issues.length > 0) {
    throw new ContentValidationError(issues);
  }

  return {
    profileFacts,
    authoredProjects,
    contributions,
    caseStudies,
    researchOutputs,
    journeyEntries,
    credentials,
    writing,
    socialLinks,
    navigation,
  };
}
