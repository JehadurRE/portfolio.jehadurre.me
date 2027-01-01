import type { ContentRepository } from "./validation";

export type CapabilityEvidenceKind =
  | "project"
  | "research"
  | "credential"
  | "writing";

export type CapabilityEvidenceReference = {
  kind: CapabilityEvidenceKind;
  slug: string;
};

export type CapabilityDomain = {
  slug: string;
  title: string;
  description: string;
  evidence: readonly CapabilityEvidenceReference[];
};

export type ResolvedCapabilityEvidence = CapabilityEvidenceReference & {
  title: string;
  href: string;
};

export type ResolvedCapabilityDomain = Omit<CapabilityDomain, "evidence"> & {
  evidence: ResolvedCapabilityEvidence[];
};

/**
 * Capability statements stay qualitative and point to public work rather than
 * self-assessed levels or unsupported durations.
 */
export const capabilityDomains = [
  {
    slug: "bangla-unicode-systems",
    title: "Bangla and Unicode systems",
    description:
      "Text conversion, Unicode normalization, grapheme segmentation, and search integration for Bangla software.",
    evidence: [
      { kind: "project", slug: "bijoy2unicode" },
      { kind: "project", slug: "bangla-normalize" },
      { kind: "writing", slug: "bijoy-converter-font-awareness" },
      { kind: "writing", slug: "bangla-search-normalization" },
    ],
  },
  {
    slug: "developer-infrastructure",
    title: "Developer infrastructure",
    description:
      "Command-line rendering, release artifacts, CI workflows, and signed handoffs between software agents.",
    evidence: [
      { kind: "project", slug: "rattle-mermaid" },
      { kind: "project", slug: "relaywire" },
      { kind: "writing", slug: "rattle-diagram-compilers" },
      { kind: "writing", slug: "relaywire-agent-handoffs" },
    ],
  },
  {
    slug: "full-stack-cross-platform",
    title: "Full-stack and cross-platform products",
    description:
      "Institutional assessment workflows and cross-platform media clients built with typed application stacks.",
    evidence: [
      { kind: "project", slug: "onnesha-assist" },
      { kind: "project", slug: "smart-iptv-viewer" },
    ],
  },
  {
    slug: "applied-ml-edge-systems",
    title: "Applied machine learning and edge systems",
    description:
      "Status-labelled research on edge systems, Bengali speech, text-to-image generation, and MRI classification.",
    evidence: [
      { kind: "research", slug: "edge-fog-cloud-traffic-management" },
      { kind: "research", slug: "bengali-speech-emotion-sentiment" },
      { kind: "research", slug: "bangla-text-image-generation" },
      { kind: "research", slug: "brain-tumor-mri-classification" },
    ],
  },
] as const satisfies readonly CapabilityDomain[];

function missingEvidenceError(
  domain: CapabilityDomain,
  reference: CapabilityEvidenceReference,
  reason: string,
): Error {
  return new Error(
    `[capabilities] slug "${domain.slug}" field "evidence": ${reference.kind} "${reference.slug}" ${reason}`,
  );
}

export function resolveCapabilityDomains(
  repository: ContentRepository,
  domains: readonly CapabilityDomain[] = capabilityDomains,
): ResolvedCapabilityDomain[] {
  return domains.map((domain) => ({
    ...domain,
    evidence: domain.evidence.map((reference) => {
      let record: { title: string } | undefined;
      let href: string | undefined;

      switch (reference.kind) {
        case "project": {
          const project = repository.authoredProjects.find(
            ({ slug }) => slug === reference.slug,
          );
          record = project;
          href = project?.evidence[0]?.url;
          break;
        }
        case "research": {
          const research = repository.researchOutputs.find(
            ({ slug }) => slug === reference.slug,
          );
          record = research;
          href = research?.evidence[0]?.url;
          break;
        }
        case "credential": {
          const credential = repository.credentials.find(
            ({ slug }) => slug === reference.slug,
          );
          record = credential;
          href = credential?.verification?.url;
          break;
        }
        case "writing": {
          const writing = repository.writing.find(
            ({ slug }) => slug === reference.slug,
          );
          record = writing;
          href = writing?.evidence?.[0]?.url;
          break;
        }
      }

      if (!record) {
        throw missingEvidenceError(domain, reference, "does not exist");
      }
      if (!href?.startsWith("https://")) {
        throw missingEvidenceError(
          domain,
          reference,
          "does not have a public HTTPS Evidence Link",
        );
      }

      return {
        ...reference,
        title: record.title,
        href,
      };
    }),
  }));
}
