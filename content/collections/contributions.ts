import type { ContributionInput } from "../schemas";

// Public forks are kept outside authored work. A fork alone is not presented as
// evidence of an accepted upstream contribution.
export const contributions = [
  {
    slug: "dograh-fork",
    title: "Dograh public fork",
    summary:
      "A public fork of the Dograh voice-AI platform, listed separately from authored projects.",
    authorship: "contribution",
    repositoryType: "fork",
    category: ["applied-ai", "full-stack"],
    maturity: "experimental",
    technologies: ["Voice AI", "MCP"],
    topics: ["community fork", "self-hosting"],
    featured: false,
    evidence: [
      {
        label: "Public fork",
        url: "https://github.com/JehadurRE/dograh",
        kind: "repository",
      },
    ],
  },
  {
    slug: "fluttergems-fork",
    title: "Flutter Gems public fork",
    summary:
      "A public fork of the Flutter Gems community repository, listed separately from authored projects.",
    authorship: "contribution",
    repositoryType: "fork",
    category: ["mobile"],
    maturity: "experimental",
    technologies: ["Dart", "Flutter"],
    topics: ["community fork", "package discovery"],
    featured: false,
    evidence: [
      {
        label: "Public fork",
        url: "https://github.com/JehadurRE/fluttergems",
        kind: "repository",
      },
    ],
  },
] satisfies readonly ContributionInput[];
