import type { AuthoredProjectInput } from "../schemas";

export const authoredProjects = [
  {
    slug: "bijoy2unicode",
    title: "Bijoy2Unicode",
    summary:
      "A TypeScript library, command-line tool, and browser app for converting legacy Bijoy and Sutonny MJ text and documents to Unicode Bengali.",
    authorship: "authored",
    repositoryType: "original",
    category: ["bangla-computing", "developer-tools"],
    maturity: "stable",
    technologies: ["TypeScript", "Node.js", "Next.js", "OOXML"],
    topics: ["Bangla", "Unicode", "Bijoy", "document conversion"],
    featured: true,
    evidence: [
      {
        label: "Source repository",
        url: "https://github.com/JehadurRE/Bijoy2Unicode",
        kind: "repository",
      },
      {
        label: "Published npm package",
        url: "https://www.npmjs.com/package/bijoy2unicode",
        kind: "package",
      },
      {
        label: "Browser application",
        url: "https://bijoy2unicode.jehadurre.me",
        kind: "live",
      },
    ],
  },
  {
    slug: "rattle-mermaid",
    title: "rattle-mermaid",
    summary:
      "A native Mermaid-to-SVG and PNG renderer designed for command-line, documentation, and continuous-integration workflows without a browser runtime.",
    authorship: "authored",
    repositoryType: "original",
    category: ["developer-tools"],
    maturity: "stable",
    technologies: ["Rattle", "Shell", "SVG", "PNG"],
    topics: ["diagram rendering", "CLI", "CI", "developer infrastructure"],
    featured: true,
    evidence: [
      {
        label: "Source repository",
        url: "https://github.com/JehadurRE/rattle-mermaid",
        kind: "repository",
      },
      {
        label: "Latest verified release",
        url: "https://github.com/JehadurRE/rattle-mermaid/releases/tag/v0.7.1",
        kind: "package",
      },
    ],
  },
  {
    slug: "bangla-normalize",
    title: "bangla-normalize",
    summary:
      "Companion TypeScript and Dart libraries for Bangla Unicode normalization, search keys, grapheme segmentation, and full-text search adapters.",
    authorship: "authored",
    repositoryType: "original",
    category: ["bangla-computing", "developer-tools"],
    maturity: "stable",
    technologies: ["TypeScript", "Dart", "Unicode", "SQLite FTS5"],
    topics: ["Bangla", "normalization", "search", "graphemes"],
    featured: true,
    evidence: [
      {
        label: "Source repository",
        url: "https://github.com/JehadurRE/bangla-normalize",
        kind: "repository",
      },
      {
        label: "npm package",
        url: "https://www.npmjs.com/package/bangla-normalize",
        kind: "package",
      },
      {
        label: "Dart package",
        url: "https://pub.dev/packages/bangla_normalize",
        kind: "package",
      },
      {
        label: "Interactive playground",
        url: "https://bangla-normalize.vercel.app",
        kind: "live",
      },
    ],
  },
  {
    slug: "onnesha-assist",
    title: "Onnesha Assessment Arena",
    summary:
      "A work-in-progress institutional examination and merit platform with PIN-gated sessions, regional rosters, proctoring signals, and certificate verification routes.",
    authorship: "authored",
    repositoryType: "original",
    category: ["full-stack"],
    maturity: "work-in-progress",
    technologies: [
      "TypeScript",
      "React",
      "TanStack Start",
      "Vite",
      "SQLite",
    ],
    topics: ["assessment", "education", "proctoring", "certificates"],
    featured: true,
    evidence: [
      {
        label: "Source repository and status",
        url: "https://github.com/JehadurRE/OnneshaAssist",
        kind: "repository",
      },
    ],
  },
  {
    slug: "relaywire",
    title: "relaywire",
    summary:
      "A self-hosted MCP and signed-webhook relay for passing tasks between AI agents.",
    authorship: "authored",
    repositoryType: "original",
    category: ["developer-tools", "applied-ai"],
    maturity: "active",
    technologies: ["TypeScript", "Node.js", "MCP", "HMAC"],
    topics: ["AI agents", "webhooks", "task handoff", "self-hosting"],
    featured: false,
    evidence: [
      {
        label: "Source repository",
        url: "https://github.com/JehadurRE/relaywire",
        kind: "repository",
      },
      {
        label: "Published npm package",
        url: "https://www.npmjs.com/package/relaywire",
        kind: "package",
      },
    ],
  },
  {
    slug: "smart-iptv-viewer",
    title: "Smart IPTV Viewer",
    summary:
      "A React Native and Expo client for managing M3U playlists and browsing channels across mobile, tablet, television, and web targets.",
    authorship: "authored",
    repositoryType: "original",
    category: ["mobile", "full-stack"],
    maturity: "active",
    technologies: ["TypeScript", "React Native", "Expo"],
    topics: ["cross-platform", "IPTV", "M3U", "media client"],
    featured: false,
    evidence: [
      {
        label: "Source repository",
        url: "https://github.com/JehadurRE/smart-iptv-viewer",
        kind: "repository",
      },
    ],
  },
] satisfies readonly AuthoredProjectInput[];
