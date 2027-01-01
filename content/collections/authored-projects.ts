import { liveSnapshot } from "../live-snapshot";
import type { AuthoredProjectInput } from "../schemas";

const repoByName = new Map(
  liveSnapshot.github.repos.map((repo) => [repo.name.toLowerCase(), repo]),
);

function enrichFromSnapshot(
  project: AuthoredProjectInput,
  repoName: string,
): AuthoredProjectInput {
  const repo = repoByName.get(repoName.toLowerCase());
  if (!repo) return project;

  return {
    ...project,
    stars: repo.stars,
    language: repo.language ?? project.language,
    updatedAt: repo.pushedAt,
  };
}

const rawAuthoredProjects: readonly { repoName: string; project: AuthoredProjectInput }[] = [
  {
    repoName: "Bijoy2Unicode",
    project: {
      slug: "bijoy2unicode",
      title: "Bijoy2Unicode",
      summary:
        "A TypeScript library, command-line tool, and browser app for converting legacy Bijoy and Sutonny MJ text and Word documents (.docx, .odt, .rtf, .html) to Unicode Bengali while keeping English runs intact.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "developer-tools"],
      maturity: "stable",
      technologies: ["TypeScript", "Node.js", "Next.js", "OOXML"],
      topics: ["Bangla", "Unicode", "Bijoy", "document conversion", "npm"],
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
  },
  {
    repoName: "rattle-mermaid",
    project: {
      slug: "rattle-mermaid",
      title: "rattle-mermaid",
      summary:
        "Zero-Chromium Mermaid renderer supporting 27 diagram types to self-contained SVG and native PNG (with Bengali ligatures) in a single ~2 MB static Rattle binary rendering in sub-millisecond time.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "stable",
      technologies: ["Rattle", "Shell", "SVG", "PNG", "CI/CD"],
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
  },
  {
    repoName: "bangla-normalize",
    project: {
      slug: "bangla-normalize",
      title: "bangla-normalize",
      summary:
        "Companion TypeScript and Dart libraries for Bangla Unicode normalization, lossy search keys, grapheme segmentation, and full-text search adapters for Orama, Lunr, MiniSearch, FlexSearch, and SQLite FTS5.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "developer-tools"],
      maturity: "stable",
      technologies: ["TypeScript", "Dart", "Unicode", "SQLite FTS5"],
      topics: ["Bangla", "normalization", "search", "graphemes", "npm", "pub.dev"],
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
  },
  {
    repoName: "OnneshaAssist",
    project: {
      slug: "onnesha-assist",
      title: "Onnesha Assessment Arena",
      summary:
        "A work-in-progress institutional examination and merit platform with PIN-gated sessions, regional rosters, seat lock, proctoring signals, merit gazettes, and certificate verification routes.",
      authorship: "authored",
      repositoryType: "original",
      category: ["full-stack"],
      maturity: "work-in-progress",
      technologies: ["TypeScript", "React", "TanStack Start", "Vite", "SQLite"],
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
  },
  {
    repoName: "rolltape",
    project: {
      slug: "rolltape",
      title: "rolltape",
      summary:
        "VHS for web apps — write a declarative 10-line .tape script and render smooth, studio-quality product demo videos and GIFs automatically inside CI with Playwright and FFmpeg.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "active",
      technologies: ["TypeScript", "Playwright", "FFmpeg", "Node.js"],
      topics: ["demo videos", "CLI", "CI", "automation", "npm"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/rolltape",
          kind: "repository",
        },
        {
          label: "Published npm package",
          url: "https://www.npmjs.com/package/rolltape",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "relaywire",
    project: {
      slug: "relaywire",
      title: "relaywire",
      summary:
        "A self-hosted Model Context Protocol (MCP) and HMAC-SHA256 signed-webhook relay that enables AI coding agents to hand off tasks and wake each other up reliably.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools", "applied-ai"],
      maturity: "active",
      technologies: ["TypeScript", "Node.js", "MCP", "HMAC"],
      topics: ["AI agents", "webhooks", "task handoff", "self-hosting", "npm"],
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
  },
  {
    repoName: "bengali_pdf",
    project: {
      slug: "bengali-pdf",
      title: "bengali_pdf",
      summary:
        "HarfBuzz-shaped, searchable Bengali PDF text rendering for Flutter on native platforms—preserving logical Unicode for text selection and search while painting shaped ligatures.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "mobile"],
      maturity: "active",
      technologies: ["Dart", "Flutter", "HarfBuzz", "PDF"],
      topics: ["Bangla", "PDF", "text shaping", "Flutter", "pub.dev"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/bengali_pdf",
          kind: "repository",
        },
        {
          label: "Published pub.dev package",
          url: "https://pub.dev/packages/bengali_pdf",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "go_router_back_handler",
    project: {
      slug: "go-router-back-handler",
      title: "go_router_back_handler",
      summary:
        "Cross-platform Flutter back-button handler for GoRouter v13+ across Android, iOS, web, macOS, Windows, and Linux—including root routes, predictive back, shell policies, and guards.",
      authorship: "authored",
      repositoryType: "original",
      category: ["mobile", "developer-tools"],
      maturity: "stable",
      technologies: ["Dart", "Flutter", "GoRouter", "Kotlin"],
      topics: ["Flutter", "navigation", "cross-platform", "pub.dev"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/go_router_back_handler",
          kind: "repository",
        },
        {
          label: "Published pub.dev package",
          url: "https://pub.dev/packages/go_router_back_handler",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "agent-guard",
    project: {
      slug: "agent-guard",
      title: "agent-guard",
      summary:
        "Rust OS resource, disk-I/O, and orphan-process supervisor CLI for local AI coding agents—capping cumulative writes and aggregate RSS, enforcing timeouts, and reaping orphan trees.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools", "applied-ai"],
      maturity: "active",
      technologies: ["Rust", "CLI", "OS Process Supervision"],
      topics: ["AI agents", "systems", "resource limits", "supervisor"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/agent-guard",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "banglafix",
    project: {
      slug: "banglafix",
      title: "BanglaFix",
      summary:
        "Paste legacy Bijoy or broken Unicode Bangla and get clean normalized Unicode back with a visual before/after diff—shipped as a web app and ASI:One agent starter.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "applied-ai"],
      maturity: "active",
      technologies: ["JavaScript", "TypeScript", "Unicode", "AI Agent"],
      topics: ["Bangla", "diff", "Bijoy", "Unicode", "web app"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/banglafix",
          kind: "repository",
        },
        {
          label: "Live web application",
          url: "https://banglafix.vercel.app",
          kind: "live",
        },
      ],
    },
  },
  {
    repoName: "rattle-plantuml",
    project: {
      slug: "rattle-plantuml",
      title: "rattle-plantuml",
      summary:
        "Native PlantUML sequence-diagram-to-SVG compiler in 100% Rattle (~650 KB static binary) running in sub-millisecond time without Java, Graphviz, or Docker.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "active",
      technologies: ["Rattle", "Shell", "SVG", "PlantUML"],
      topics: ["diagram compiler", "CLI", "static binary", "developer tools"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/rattle-plantuml",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "rattle-erd",
    project: {
      slug: "rattle-erd",
      title: "rattle-erd",
      summary:
        "SQL DDL, DBML, and Prisma schema to crow's-foot ER diagram SVG compiler in a single zero-dependency static Rattle binary—no Graphviz, Node.js, or Chromium required.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "active",
      technologies: ["Rattle", "SQL", "Prisma", "DBML", "SVG"],
      topics: ["ERD", "database schemas", "CLI", "diagram rendering"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/rattle-erd",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "rattle-blockdiag",
    project: {
      slug: "rattle-blockdiag",
      title: "rattle-blockdiag",
      summary:
        "Zero-dependency static binary compiler for blockdiag (.diag) architecture block diagrams to clean SVG in 100% Rattle—eliminating Python, Pillow, and Graphviz runtime setup.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "active",
      technologies: ["Rattle", "Shell", "SVG"],
      topics: ["blockdiag", "diagram rendering", "CLI", "static binary"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/rattle-blockdiag",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "syloti-nagri-bangla-translator",
    project: {
      slug: "syloti-nagri-bangla-translator",
      title: "Syloti Nagri ↔ Bangla Translator",
      summary:
        "Interactive web platform and REST API ecosystem for converting between Bangla, Syloti Nagri, and phonetic scripts with learning exercises for preserving Sylheti literacy.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "full-stack"],
      maturity: "active",
      technologies: ["TypeScript", "React", "Express.js", "REST API"],
      topics: ["Syloti Nagri", "Bangla", "low-resource scripts", "translator"],
      featured: false,
      evidence: [
        {
          label: "Translator repository",
          url: "https://github.com/JehadurRE/syloti-nagri-bangla-translator",
          kind: "repository",
        },
        {
          label: "Express API repository",
          url: "https://github.com/JehadurRE/syloti-converter-api-express",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "arb-metadata-tools",
    project: {
      slug: "arb-metadata-tools",
      title: "arb-metadata-tools",
      summary:
        "Python CLI and utility suite published on PyPI for generating and managing Flutter, Angular, and Chrome extension ARB (Application Resource Bundle) i18n metadata.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools", "mobile"],
      maturity: "stable",
      technologies: ["Python", "ARB", "Flutter i18n", "CLI"],
      topics: ["localization", "i18n", "PyPI", "Flutter"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/arb-metadata-tools",
          kind: "repository",
        },
        {
          label: "Published PyPI package",
          url: "https://pypi.org/project/arb-metadata-tools/",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "markdown-to-google-docs",
    project: {
      slug: "markdown-to-google-docs",
      title: "Markdown to Google Docs (md2gdocs)",
      summary:
        "VS Code extension published on the Visual Studio Marketplace that converts Markdown documents into cleanly formatted Google Docs in a single shortcut.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "stable",
      technologies: ["TypeScript", "VS Code API", "Markdown"],
      topics: ["VS Code extension", "Google Docs", "productivity"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/markdown-to-google-docs",
          kind: "repository",
        },
        {
          label: "Visual Studio Marketplace",
          url: "https://marketplace.visualstudio.com/items?itemName=JehadurRE.markdown-to-google-docs",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "rightclick-unchained",
    project: {
      slug: "rightclick-unchained",
      title: "RightClick Unchained",
      summary:
        "Privacy-first Manifest V3 Chrome extension on the Chrome Web Store that restores right-click context menus, text selection, copy, cut, and password paste on restrictive sites.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools", "full-stack"],
      maturity: "stable",
      technologies: ["JavaScript", "Chrome Extensions MV3", "HTML"],
      topics: ["browser extension", "accessibility", "privacy"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/rightclick-unchained",
          kind: "repository",
        },
        {
          label: "Chrome Web Store listing",
          url: "https://chromewebstore.google.com/detail/rightclick-unchained-abso/adhlcpbcflhkeenbcadbjldfdgbnnbdd",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "eslint-plugin-windows-safe",
    project: {
      slug: "eslint-plugin-windows-safe",
      title: "eslint-plugin-windows-safe & win-esm-doctor",
      summary:
        "ESLint ruleset and diagnostic CLI that catch Node.js code patterns that run on macOS/Linux but crash on Windows (ESM file URL scheme bugs and .cmd spawn failures).",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "active",
      technologies: ["TypeScript", "ESLint", "Node.js", "Windows"],
      topics: ["linting", "cross-platform", "Node.js", "npm"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/eslint-plugin-windows-safe",
          kind: "repository",
        },
        {
          label: "ESLint plugin on npm",
          url: "https://www.npmjs.com/package/eslint-plugin-windows-safe",
          kind: "package",
        },
        {
          label: "win-esm-doctor CLI on npm",
          url: "https://www.npmjs.com/package/win-esm-doctor",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "bangla-digits",
    project: {
      slug: "bangla-digits",
      title: "bangla-digits",
      summary:
        "Zero-dependency TypeScript/JavaScript and Dart/Flutter library for Bengali/Western numeral conversion, lakh-crore formatting, BDT Taka currency, and Bangla number-to-words.",
      authorship: "authored",
      repositoryType: "original",
      category: ["bangla-computing", "developer-tools"],
      maturity: "active",
      technologies: ["TypeScript", "Dart", "Flutter", "i18n"],
      topics: ["Bangla", "numerals", "currency", "npm"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/bangla-digits",
          kind: "repository",
        },
        {
          label: "Published npm package",
          url: "https://www.npmjs.com/package/bangla-digits",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "openclaw-apple-mail",
    project: {
      slug: "openclaw-apple-mail",
      title: "openclaw-apple-mail",
      summary:
        "Native Apple Mail channel plugin for OpenClaw and Hermes AI agents using macOS AppleScript integration with isolated agent sessions per email thread.",
      authorship: "authored",
      repositoryType: "original",
      category: ["applied-ai", "developer-tools"],
      maturity: "active",
      technologies: ["JavaScript", "AppleScript", "macOS", "OpenClaw"],
      topics: ["AI agents", "email automation", "macOS", "npm"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/openclaw-apple-mail",
          kind: "repository",
        },
        {
          label: "Published npm package",
          url: "https://www.npmjs.com/package/@jehadurre/openclaw-apple-mail",
          kind: "package",
        },
      ],
    },
  },
  {
    repoName: "smart-iptv-viewer",
    project: {
      slug: "smart-iptv-viewer",
      title: "Smart IPTV Viewer",
      summary:
        "Cross-platform React Native and Expo IPTV client for managing M3U playlists, browsing categories, saving favorites, and streaming across mobile, tablet, television, and web.",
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
  },
  {
    repoName: "paperpal-ai-report-pdf",
    project: {
      slug: "paperpal-ai-report-pdf",
      title: "Paperpal AI Report PDF Exporter",
      summary:
        "100% local Manifest V3 Chrome extension that exports visible Paperpal AI Detection and Plagiarism Overview cards into clean, multi-page vector PDFs without scroll clipping.",
      authorship: "authored",
      repositoryType: "original",
      category: ["research-tooling", "developer-tools"],
      maturity: "active",
      technologies: ["JavaScript", "Chrome Extensions MV3", "PDF"],
      topics: ["research tooling", "PDF export", "browser extension"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/paperpal-ai-report-pdf",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "Lekhok",
    project: {
      slug: "lekhok",
      title: "Lekhok",
      summary:
        "Android social blogging platform developed during B.Sc. CSE at AUST using Kotlin, Java, and Firebase with real-time post editing, draft management, and community interaction.",
      authorship: "authored",
      repositoryType: "original",
      category: ["mobile", "full-stack"],
      maturity: "stable",
      technologies: ["Kotlin", "Java", "Firebase", "Android", "Gradle"],
      topics: ["Android", "blogging", "Firebase", "AUST"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/Lekhok",
          kind: "repository",
        },
      ],
    },
  },
  {
    repoName: "custom-morse-code",
    project: {
      slug: "custom-morse-code",
      title: "Custom Morse Code",
      summary:
        "Python translator for bidirectional text-to-Morse encoding and decoding with customizable symbols for dots and dashes.",
      authorship: "authored",
      repositoryType: "original",
      category: ["developer-tools"],
      maturity: "stable",
      technologies: ["Python", "Algorithms"],
      topics: ["encoding", "Python", "CLI"],
      featured: false,
      evidence: [
        {
          label: "Source repository",
          url: "https://github.com/JehadurRE/custom-morse-code",
          kind: "repository",
        },
      ],
    },
  },
];

export const authoredProjects: readonly AuthoredProjectInput[] = rawAuthoredProjects.map(
  ({ repoName, project }) => enrichFromSnapshot(project, repoName),
);
