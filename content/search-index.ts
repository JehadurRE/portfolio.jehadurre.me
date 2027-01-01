import type { ContentRepository } from "./validation";
import { contentRepository } from "./index";
import type { SearchDocument } from "@/lib/search";
import {
  projectCategoryLabels,
  projectMaturityLabels,
} from "@/lib/project-discovery";

const sectionDocuments = [
  {
    id: "section:introduction",
    kind: "section",
    title: "Introduction",
    description: "Professional focus, availability, and primary actions.",
    terms: ["home", "software engineer", "researcher", "profile"],
    href: "/#introduction",
  },
  {
    id: "section:work",
    kind: "section",
    title: "Work",
    description: "Authored projects, community contributions, and Case Studies.",
    terms: ["selected work", "projects", "project catalog", "case studies"],
    href: "/work",
  },
  {
    id: "section:capabilities",
    kind: "section",
    title: "Capabilities",
    description: "Engineering domains traced to public evidence.",
    terms: ["skills", "technology", "evidence"],
    href: "/#capabilities",
  },
  {
    id: "section:research",
    kind: "section",
    title: "Research",
    description: "Published, ongoing, and in-preparation research outputs.",
    terms: ["publications", "papers", "research catalog"],
    href: "/research",
  },
  {
    id: "section:journey",
    kind: "section",
    title: "Professional journey",
    description: "Experience, education, achievements, and open-source milestones.",
    terms: ["journey", "timeline", "experience", "education"],
    href: "/#journey",
  },
  {
    id: "section:writing",
    kind: "section",
    title: "Writing",
    description: "Published engineering notes and articles.",
    terms: ["articles", "posts", "writing index"],
    href: "/writing",
  },
  {
    id: "section:credentials",
    kind: "section",
    title: "Credentials",
    description: "Verified certifications and achievements.",
    terms: ["certifications", "achievements", "issuer", "verification"],
    href: "/#credentials",
  },
  {
    id: "section:contact",
    kind: "section",
    title: "Contact",
    description: "Email, professional profiles, availability, and résumé.",
    terms: ["email", "resume", "résumé", "github", "linkedin"],
    href: "/#contact",
  },
] satisfies readonly SearchDocument[];

export function buildSearchIndex(
  repository: ContentRepository,
): SearchDocument[] {
  const projects = [
    ...repository.authoredProjects,
    ...repository.contributions,
  ].map(
    (project): SearchDocument => ({
      id: `project:${project.slug}`,
      kind: "project",
      title: project.title,
      description: project.summary,
      terms: [
        ...project.technologies,
        ...project.topics,
        ...project.category.map((category) => projectCategoryLabels[category]),
        projectMaturityLabels[project.maturity],
        project.authorship === "authored"
          ? "authored work original project"
          : "community contribution",
        `${project.repositoryType} repository`,
      ],
      href: `/work/${project.slug}`,
    }),
  );

  const research = repository.researchOutputs.map(
    (output): SearchDocument => ({
      id: `research:${output.slug}`,
      kind: "research",
      title: output.title,
      description: output.summary,
      terms: [
        ...output.authors,
        String(output.year),
        output.outputType,
        output.status.replaceAll("-", " "),
        ...(output.venue ? [output.venue] : []),
      ],
      href: `/research/${output.slug}`,
    }),
  );

  const writing = repository.writing.map(
    (entry): SearchDocument => ({
      id: `writing:${entry.slug}`,
      kind: "writing",
      title: entry.title,
      description: entry.summary,
      terms: [
        ...entry.topics,
        entry.status.replaceAll("-", " "),
        ...(entry.status === "published" ? [entry.publicationDate] : []),
      ],
      href: `/writing/${entry.slug}`,
    }),
  );

  const credentials = repository.credentials.map(
    (credential): SearchDocument => ({
      id: `credential:${credential.slug}`,
      kind: "credential",
      title: credential.title,
      description: `${credential.issuer}, ${credential.dateLabel?.toLowerCase() ?? "issued"} ${credential.issueDate}`,
      terms: [
        credential.issuer,
        credential.issueDate,
        ...(credential.credentialId ? [credential.credentialId] : []),
      ],
      href: "/#credentials",
    }),
  );

  return [...sectionDocuments, ...projects, ...research, ...writing, ...credentials];
}

export const searchIndex = buildSearchIndex(contentRepository);
