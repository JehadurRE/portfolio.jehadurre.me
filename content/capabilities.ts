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

export type SkillGroup = {
  id: string;
  label: string;
  summary: string;
  skills: readonly string[];
};

/**
 * Verified technical skills organized from LinkedIn, GitHub repositories,
 * and earned Credly / Coursera credentials.
 */
export const technicalSkillGroups: readonly SkillGroup[] = [
  {
    id: "frontend",
    label: "Frontend & Interactive UI",
    summary: "Typed React/Next.js interfaces, 3D WebGL experiences, and accessible design systems.",
    skills: [
      "TypeScript",
      "JavaScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "Redux / Redux Thunk",
      "Three.js / R3F",
      "HTML5 & CSS Grid",
      "TanStack Start",
      "Vite",
    ],
  },
  {
    id: "backend",
    label: "Backend, APIs & Databases",
    summary: "Production REST APIs, relational/document modeling, and full-stack server architecture.",
    skills: [
      "Node.js",
      "Express.js",
      "Python",
      "PHP & Laravel",
      "ASP.NET MVC / C#",
      "PostgreSQL",
      "MongoDB",
      "SQLite FTS5",
      "Supabase",
      "REST APIs",
    ],
  },
  {
    id: "systems-cli",
    label: "Systems, CLIs & Tooling",
    summary: "Zero-dependency static compilers, process supervisors, linters, and editor extensions.",
    skills: [
      "Rust",
      "Rattle",
      "C / C++",
      "Java",
      "Playwright & FFmpeg",
      "ESLint Plugins",
      "VS Code Extensions",
      "Chrome Extensions (MV3)",
      "Linux & Bash",
      "Git & GitHub",
    ],
  },
  {
    id: "bangla-unicode",
    label: "Bangla & Low-Resource Scripts",
    summary: "Legacy ANSI conversion, Unicode normalization, HarfBuzz shaping, and search adapters.",
    skills: [
      "Unicode & Graphemes",
      "Bijoy / Sutonny MJ",
      "Syloti Nagri",
      "HarfBuzz Text Shaping",
      "OOXML (.docx)",
      "Orama / Lunr / FlexSearch",
      "Full-Text Search",
      "i18n / ARB Tooling",
    ],
  },
  {
    id: "cloud-ai",
    label: "Cloud, DevOps & AI Agents",
    summary: "Google Cloud serverless/GKE security, Docker CI/CD, MCP relays, and applied ML.",
    skills: [
      "Google Cloud (GCP)",
      "Cloud Run & Cloud Functions",
      "Kubernetes / GKE",
      "Cloud IAM & KMS",
      "Docker",
      "GitHub Actions CI/CD",
      "Google ADK & AI Agents",
      "MCP & Signed Webhooks",
      "n8n Workflows",
      "Machine Learning & NLP",
    ],
  },
  {
    id: "mobile",
    label: "Mobile & Cross-Platform",
    summary: "Published Flutter/Dart packages, React Native Expo apps, and native Android development.",
    skills: [
      "Flutter",
      "Dart",
      "GoRouter",
      "React Native",
      "Expo",
      "Kotlin",
      "Android & Firebase",
      "MethodChannel FFI",
    ],
  },
] as const;

/**
 * Capability statements stay qualitative and point to public work rather than
 * self-assessed levels or unsupported durations.
 */
export const capabilityDomains = [
  {
    slug: "bangla-unicode-systems",
    title: "Bangla and Unicode systems",
    description:
      "Text conversion, Unicode normalization, HarfBuzz PDF shaping, Syloti Nagri translation, and full-text search integration.",
    evidence: [
      { kind: "project", slug: "bijoy2unicode" },
      { kind: "project", slug: "bangla-normalize" },
      { kind: "project", slug: "bengali-pdf" },
      { kind: "writing", slug: "bijoy-converter-font-awareness" },
      { kind: "writing", slug: "bangla-search-normalization" },
    ],
  },
  {
    slug: "developer-infrastructure",
    title: "Developer infrastructure & CLIs",
    description:
      "Zero-dependency native diagram compilers, declarative CI demo recorders, Rust agent supervisors, and cross-platform linters.",
    evidence: [
      { kind: "project", slug: "rattle-mermaid" },
      { kind: "project", slug: "rolltape" },
      { kind: "project", slug: "agent-guard" },
      { kind: "project", slug: "relaywire" },
      { kind: "writing", slug: "rattle-diagram-compilers" },
    ],
  },
  {
    slug: "full-stack-cross-platform",
    title: "Full-stack and cross-platform products",
    description:
      "Institutional assessment portals, Next.js & MongoDB web platforms, published Flutter packages, and React Native apps.",
    evidence: [
      { kind: "project", slug: "onnesha-assist" },
      { kind: "project", slug: "go-router-back-handler" },
      { kind: "project", slug: "smart-iptv-viewer" },
      { kind: "project", slug: "markdown-to-google-docs" },
    ],
  },
  {
    slug: "cloud-ai-agents",
    title: "Cloud security, DevOps & AI agents",
    description:
      "Google Cloud Run, GKE/IAM security, Agent Development Kit (ADK), MCP relays, Docker, and GitHub Actions automation.",
    evidence: [
      { kind: "credential", slug: "credly-engineer-ai-agents-with-agent-development-kit-adk" },
      { kind: "credential", slug: "credly-develop-serverless-applications-on-cloud-run-skill-badge" },
      { kind: "credential", slug: "credly-implement-cloud-security-fundamentals-on-google-cloud-skill-badge" },
      { kind: "writing", slug: "relaywire-agent-handoffs" },
    ],
  },
  {
    slug: "applied-ml-edge-systems",
    title: "Applied machine learning and edge systems",
    description:
      "CRC Press published research on edge-fog-cloud traffic systems alongside ongoing Bengali speech, text-to-image, and MRI research.",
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
