import { z } from "zod";

const nonEmptyText = z.string().trim().min(1, "Required");
const textList = z.array(nonEmptyText).min(1, "At least one item is required");
const slug = z
  .string()
  .trim()
  .min(1, "Required")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/u,
    "Must contain only lowercase letters, numbers, and single hyphens",
  );

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) return false;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const isoDateSchema = z
  .string()
  .refine(isCalendarDate, "Must be a valid date in YYYY-MM-DD format");

const sensitiveQueryParameter = /^(?:access_?token|api_?key|auth|key|password|secret|token)$/iu;

function validatePublicUrl(
  value: string,
  context: z.core.$RefinementCtx<string>,
  allowedProtocols: ReadonlySet<string>,
): void {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    context.addIssue({ code: "custom", message: "Must be a valid URL" });
    return;
  }

  if (!allowedProtocols.has(parsed.protocol)) {
    context.addIssue({
      code: "custom",
      message: `URL scheme must be ${[...allowedProtocols].join(" or ")}`,
    });
  }

  if (parsed.username || parsed.password) {
    context.addIssue({
      code: "custom",
      message: "URL must not contain embedded credentials",
    });
  }

  for (const key of parsed.searchParams.keys()) {
    if (sensitiveQueryParameter.test(key)) {
      context.addIssue({
        code: "custom",
        message: `URL must not contain sensitive query parameter "${key}"`,
      });
    }
  }
}

export const httpsUrlSchema = z
  .string()
  .trim()
  .superRefine((value, context) =>
    validatePublicUrl(value, context, new Set(["https:"])),
  );

export const publicUrlSchema = z
  .string()
  .trim()
  .superRefine((value, context) => {
    validatePublicUrl(value, context, new Set(["https:", "mailto:"]));

    if (value.startsWith("mailto:")) {
      const address = value.slice("mailto:".length).split("?", 1)[0];
      if (!z.email().safeParse(address).success) {
        context.addIssue({
          code: "custom",
          message: "mailto URL must contain a valid email address",
        });
      }
    }
  });

export const internalPathSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .refine((value) => value.startsWith("/"), "Must start with /")
  .refine((value) => !value.startsWith("//"), "Must not be protocol-relative")
  .refine(
    (value) => !value.split(/[?#]/u, 1)[0].split("/").includes(".."),
    "Must not contain parent-directory segments",
  );

export const evidenceKindSchema = z.enum([
  "repository",
  "live",
  "package",
  "publication",
  "credential",
  "profile",
  "article",
]);

export const evidenceLinkSchema = z
  .object({
    label: nonEmptyText,
    url: publicUrlSchema,
    kind: evidenceKindSchema,
  })
  .strict();

const spokenLanguageSchema = z
  .object({
    name: nonEmptyText,
    proficiency: nonEmptyText,
    detail: nonEmptyText.optional(),
  })
  .strict();

export const profileFactsSchema = z
  .object({
    slug: z.literal("profile"),
    name: nonEmptyText,
    handle: nonEmptyText,
    headline: nonEmptyText,
    summary: nonEmptyText,
    about: z.array(nonEmptyText).min(1).optional(),
    avatarUrl: httpsUrlSchema.optional(),
    contactStatement: nonEmptyText,
    company: nonEmptyText.optional(),
    location: nonEmptyText,
    availability: nonEmptyText,
    remoteAvailability: nonEmptyText,
    opportunityStatus: nonEmptyText,
    email: z.email(),
    resumePath: internalPathSchema,
    specialties: textList,
    languages: z.array(spokenLanguageSchema).optional(),
    highlights: z.array(nonEmptyText).optional(),
    services: z.array(nonEmptyText).optional(),
  })
  .strict();

export const projectCategorySchema = z.enum([
  "bangla-computing",
  "developer-tools",
  "full-stack",
  "mobile",
  "applied-ai",
  "research-tooling",
]);

export const projectMaturitySchema = z.enum([
  "active",
  "stable",
  "experimental",
  "work-in-progress",
  "archived",
]);

export const repositoryTypeSchema = z.enum([
  "original",
  "fork",
  "mirror",
  "template",
]);

const projectFields = {
  slug,
  title: nonEmptyText,
  summary: nonEmptyText,
  repositoryType: repositoryTypeSchema,
  category: z.array(projectCategorySchema).min(1, "At least one category is required"),
  maturity: projectMaturitySchema,
  technologies: textList,
  topics: textList,
  featured: z.boolean(),
  stars: z.number().int().nonnegative().optional(),
  language: nonEmptyText.optional(),
  updatedAt: isoDateSchema.optional(),
  evidence: z.array(evidenceLinkSchema).min(1, "At least one Evidence Link is required"),
};

export const authoredProjectSchema = z
  .object({
    ...projectFields,
    authorship: z.literal("authored"),
    repositoryType: z.enum(["original", "template"]),
  })
  .strict();

export const contributionSchema = z
  .object({
    ...projectFields,
    authorship: z.literal("contribution"),
  })
  .strict();

export const verifiedOutcomeSchema = z
  .object({
    statement: nonEmptyText,
    evidence: evidenceLinkSchema,
  })
  .strict();

const responsiveMediaSourceSchema = z
  .object({
    src: internalPathSchema,
    width: z.number().int().positive(),
    type: z.enum(["image/webp", "image/png", "image/svg+xml"]),
  })
  .strict();

const visualMediaFields = {
  src: internalPathSchema,
  sources: z.array(responsiveMediaSourceSchema).default([]),
  alt: nonEmptyText,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: nonEmptyText,
  evidence: evidenceLinkSchema,
};

export const mediaAssetSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("screenshot"),
      ...visualMediaFields,
    })
    .strict(),
  z
    .object({
      kind: z.literal("diagram"),
      ...visualMediaFields,
    })
    .strict(),
  z
    .object({
      kind: z.literal("code"),
      language: nonEmptyText,
      sourcePath: nonEmptyText,
      code: nonEmptyText,
      caption: nonEmptyText,
      evidence: evidenceLinkSchema,
    })
    .strict(),
]);

export const caseStudySchema = z
  .object({
    slug,
    projectSlug: slug,
    context: nonEmptyText,
    problem: nonEmptyText,
    role: nonEmptyText,
    constraints: textList,
    decisions: z
      .array(
        z
          .object({
            title: nonEmptyText,
            rationale: nonEmptyText,
          })
          .strict(),
      )
      .min(1, "At least one major decision is required"),
    implementation: textList,
    evidence: z.array(evidenceLinkSchema).min(1, "At least one Evidence Link is required"),
    outcomes: z.array(verifiedOutcomeSchema).min(1, "At least one verified outcome is required"),
    media: z.array(mediaAssetSchema).default([]),
  })
  .strict();

const researchBaseFields = {
  slug,
  title: nonEmptyText,
  authors: textList,
  year: z.number().int().min(1900).max(2100),
  outputType: nonEmptyText,
  venue: nonEmptyText.optional(),
  summary: nonEmptyText,
  evidence: z.array(evidenceLinkSchema).min(1, "At least one Evidence Link is required"),
};

export const researchOutputSchema = z.discriminatedUnion("status", [
  z
    .object({
      ...researchBaseFields,
      status: z.literal("published"),
      publicationDate: isoDateSchema.optional(),
    })
    .strict(),
  z
    .object({
      ...researchBaseFields,
      status: z.literal("ongoing"),
    })
    .strict(),
  z
    .object({
      ...researchBaseFields,
      status: z.literal("in-preparation"),
    })
    .strict(),
]);

export const previewImageSourceSchema = z.union([
  httpsUrlSchema,
  internalPathSchema,
]);

export const previewMediaItemSchema = z
  .object({
    src: previewImageSourceSchema,
    alt: nonEmptyText,
    caption: nonEmptyText.optional(),
  })
  .strict();

export const journeyEntrySchema = z
  .object({
    slug,
    kind: z.enum([
      "experience",
      "education",
      "credential",
      "achievement",
      "open-source",
      "volunteering",
    ]),
    badgeLabel: nonEmptyText.optional(),
    title: nonEmptyText,
    organization: nonEmptyText.optional(),
    location: nonEmptyText.optional(),
    roleType: nonEmptyText.optional(),
    startDate: isoDateSchema,
    endDate: isoDateSchema.optional(),
    ongoing: z.boolean().optional(),
    summary: nonEmptyText,
    highlights: z.array(nonEmptyText).optional(),
    skills: z.array(nonEmptyText).optional(),
    previewMedia: z.array(previewMediaItemSchema).optional(),
    evidence: z.array(evidenceLinkSchema).min(1).optional(),
  })
  .strict()
  .superRefine((entry, context) => {
    if (entry.endDate && entry.endDate < entry.startDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Must be on or after startDate",
      });
    }
  });

export const credentialSchema = z
  .object({
    slug,
    title: nonEmptyText,
    issuer: nonEmptyText,
    issueDate: isoDateSchema,
    // Set when the source confirms an exam date rather than an issue date.
    dateLabel: z.literal("Exam date").optional(),
    badgeLabel: nonEmptyText.optional(),
    credentialId: nonEmptyText.optional(),
    category: z
      .enum(["cloud", "ai", "technical", "professional", "academic"])
      .optional(),
    source: z
      .enum(["credly", "coursera", "linkedin", "national-exam", "other"])
      .optional(),
    imageUrl: previewImageSourceSchema.optional(),
    description: nonEmptyText.optional(),
    grade: nonEmptyText.optional(),
    skills: z.array(nonEmptyText).optional(),
    verification: evidenceLinkSchema.optional(),
  })
  .strict();

export const writingSchema = z.discriminatedUnion("status", [
  z
    .object({
      slug,
      title: nonEmptyText,
      summary: nonEmptyText,
      topics: textList,
      status: z.literal("published"),
      publicationDate: isoDateSchema,
      readingTimeMinutes: z.number().int().positive().optional(),
      sourceLabel: nonEmptyText.optional(),
      localMarkdownFile: nonEmptyText.optional(),
      evidence: z.array(evidenceLinkSchema).min(1, "At least one Evidence Link is required"),
    })
    .strict(),
  z
    .object({
      slug,
      title: nonEmptyText,
      summary: nonEmptyText,
      topics: textList,
      status: z.literal("in-preparation"),
      readingTimeMinutes: z.number().int().positive().optional(),
      evidence: z.array(evidenceLinkSchema).optional(),
    })
    .strict(),
]);

export const socialLinkSchema = z
  .object({
    slug,
    label: nonEmptyText,
    platform: z.enum([
      "email",
      "github",
      "linkedin",
      "google-scholar",
      "researchgate",
      "other",
    ]),
    url: publicUrlSchema,
  })
  .strict();

export const navigationItemSchema = z
  .object({
    slug,
    label: nonEmptyText,
    href: internalPathSchema,
    order: z.number().int().nonnegative(),
  })
  .strict();

export type EvidenceLink = z.infer<typeof evidenceLinkSchema>;
export type PreviewMediaItem = z.infer<typeof previewMediaItemSchema>;
export type ProfileFacts = z.infer<typeof profileFactsSchema>;
export type AuthoredProject = z.infer<typeof authoredProjectSchema>;
export type Contribution = z.infer<typeof contributionSchema>;
export type MediaAsset = z.infer<typeof mediaAssetSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type ResearchOutput = z.infer<typeof researchOutputSchema>;
export type JourneyEntry = z.infer<typeof journeyEntrySchema>;
export type Credential = z.infer<typeof credentialSchema>;
export type Writing = z.infer<typeof writingSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type NavigationItem = z.infer<typeof navigationItemSchema>;

export type ProfileFactsInput = z.input<typeof profileFactsSchema>;
export type AuthoredProjectInput = z.input<typeof authoredProjectSchema>;
export type ContributionInput = z.input<typeof contributionSchema>;
export type CaseStudyInput = z.input<typeof caseStudySchema>;
export type ResearchOutputInput = z.input<typeof researchOutputSchema>;
export type JourneyEntryInput = z.input<typeof journeyEntrySchema>;
export type CredentialInput = z.input<typeof credentialSchema>;
export type WritingInput = z.input<typeof writingSchema>;
export type SocialLinkInput = z.input<typeof socialLinkSchema>;
export type NavigationItemInput = z.input<typeof navigationItemSchema>;
