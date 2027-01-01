import type { CaseStudyInput } from "../schemas";

export const caseStudies = [
  {
    slug: "bijoy2unicode",
    projectSlug: "bijoy2unicode",
    context:
      "Bangla documents in Bangladesh still circulate as legacy Bijoy or Sutonny MJ text, while modern search, browsers, and data systems expect Unicode Bengali.",
    problem:
      "Blind character replacement can corrupt English text and document structure, especially when a Word file mixes legacy Bangla and Latin-font runs.",
    role:
      "Author and maintainer of the TypeScript package, command-line interface, browser application, and document-conversion implementation.",
    constraints: [
      "Preserve non-Bijoy text in mixed-language documents.",
      "Run the supported conversion paths in browsers as well as Node.js.",
      "Keep file-format limitations explicit instead of promising lossless legacy binary .doc conversion.",
    ],
    decisions: [
      {
        title: "Resolve effective Word fonts before conversion",
        rationale:
          "The converter follows run, character-style, paragraph-style, and document-default font inheritance so Latin-font runs can remain unchanged.",
      },
      {
        title: "Separate the string and document entry points",
        rationale:
          "The default package stays focused on text conversion, while document support is exposed through a dedicated entry point.",
      },
      {
        title: "Keep conversion local by default",
        rationale:
          "The public app handles supported modern document formats in the browser and documents the separate limitations of binary .doc files.",
      },
    ],
    implementation: [
      "Implements legacy Bijoy-to-Unicode mappings and ordering corrections in TypeScript.",
      "Walks OOXML runs and resolves inherited fonts before selecting text for conversion.",
      "Publishes ESM, CommonJS, TypeScript declarations, a CLI, and a browser interface from one public repository.",
    ],
    evidence: [
      {
        label: "Source and implementation notes",
        url: "https://github.com/JehadurRE/Bijoy2Unicode",
        kind: "repository",
      },
      {
        label: "npm package",
        url: "https://www.npmjs.com/package/bijoy2unicode",
        kind: "package",
      },
      {
        label: "Live browser application",
        url: "https://bijoy2unicode.jehadurre.me",
        kind: "live",
      },
    ],
    outcomes: [
      {
        statement:
          "The package is publicly available on npm under the maintainer account jehadurre, with source mapped to the authored repository.",
        evidence: {
          label: "npm package metadata",
          url: "https://www.npmjs.com/package/bijoy2unicode",
          kind: "package",
        },
      },
      {
        statement:
          "The browser application provides a public conversion path for text and supported document formats.",
        evidence: {
          label: "Public application",
          url: "https://bijoy2unicode.jehadurre.me",
          kind: "live",
        },
      },
    ],
    media: [
      {
        kind: "screenshot",
        src: "/case-studies/bijoy2unicode-before-after-1600.webp",
        sources: [
          {
            src: "/case-studies/bijoy2unicode-before-after-960.webp",
            width: 960,
            type: "image/webp",
          },
          {
            src: "/case-studies/bijoy2unicode-before-after-1600.webp",
            width: 1600,
            type: "image/webp",
          },
        ],
        alt: "Side-by-side Bijoy ANSI strings and their Unicode Bangla output above command examples for text, DOCX, validation, and directory conversion.",
        width: 1600,
        height: 619,
        caption:
          "The repository's before-and-after fixture shows both the conversion result and the CLI paths exposed for text, documents, validation, and batch directories.",
        evidence: {
          label: "Screenshot source in the repository",
          url: "https://github.com/JehadurRE/Bijoy2Unicode/blob/main/docs/images/cli-and-before-after.png",
          kind: "repository",
        },
      },
    ],
  },
  {
    slug: "rattle-mermaid",
    projectSlug: "rattle-mermaid",
    context:
      "Documentation and continuous-integration pipelines often need to render Mermaid diagrams where installing Node.js and a browser engine is undesirable.",
    problem:
      "The project needed a deterministic command-line renderer that could produce self-contained diagram assets without a browser runtime.",
    role:
      "Author and release maintainer of the renderer, command-line interface, tests, examples, installer, and GitHub Action.",
    constraints: [
      "Avoid a runtime dependency on Node.js, Chromium, Java, or Graphviz.",
      "Emit deterministic, self-contained output suitable for version control and golden tests.",
      "State unsupported or approximate Mermaid behavior explicitly.",
    ],
    decisions: [
      {
        title: "Implement parsing, layout, and rendering in one native tool",
        rationale:
          "A single binary makes the renderer usable in constrained CI and container environments.",
      },
      {
        title: "Use committed examples and golden fixtures",
        rationale:
          "Byte-stable fixtures make diagram regressions reviewable without relying on a browser screenshot service.",
      },
      {
        title: "Publish checksums with release binaries",
        rationale:
          "The installer and users can verify downloaded artifacts before execution.",
      },
    ],
    implementation: [
      "Parses Mermaid source and emits self-contained SVG or native PNG.",
      "Provides command-line validation, Markdown batch rendering, themes, watch mode, and CI integration.",
      "Ships a static Linux release artifact with a corresponding checksum file.",
    ],
    evidence: [
      {
        label: "Source and compatibility notes",
        url: "https://github.com/JehadurRE/rattle-mermaid",
        kind: "repository",
      },
      {
        label: "Release v0.7.1",
        url: "https://github.com/JehadurRE/rattle-mermaid/releases/tag/v0.7.1",
        kind: "package",
      },
    ],
    outcomes: [
      {
        statement:
          "Release v0.7.1 publishes a Linux binary and SHA-256 checksum file as downloadable assets.",
        evidence: {
          label: "Release assets",
          url: "https://github.com/JehadurRE/rattle-mermaid/releases/tag/v0.7.1",
          kind: "package",
        },
      },
    ],
    media: [
      {
        kind: "diagram",
        src: "/case-studies/rattle-architecture.svg",
        sources: [],
        alt: "Architecture diagram with a load balancer connected to a server inside an API group; the server connects to a database and storage.",
        width: 608,
        height: 332,
        caption:
          "A committed rattle-mermaid fixture rendered from Mermaid architecture syntax into a self-contained SVG.",
        evidence: {
          label: "Generated SVG and Mermaid source",
          url: "https://github.com/JehadurRE/rattle-mermaid/blob/main/examples/architecture.svg",
          kind: "repository",
        },
      },
    ],
  },
  {
    slug: "bangla-normalize",
    projectSlug: "bangla-normalize",
    context:
      "Visually equivalent Bangla strings can use different Unicode sequences, causing equality, uniqueness, tokenization, and search behavior to diverge.",
    problem:
      "General Unicode normalization does not resolve every Bangla composition, vowel-sign, khanda-ta, or joiner case needed by storage and search systems.",
    role:
      "Author and maintainer of the shared fixtures, TypeScript package, Dart package, search adapters, documentation, and playground.",
    constraints: [
      "Preserve distinctions between different Bangla letters unless a caller explicitly requests a lossy search fold.",
      "Keep TypeScript and Dart behavior aligned through shared fixtures.",
      "Integrate with search engines without making them runtime dependencies of the core package.",
    ],
    decisions: [
      {
        title: "Separate storage normalization from search folding",
        rationale:
          "Display-safe normalization and lossy lookup keys have different correctness requirements.",
      },
      {
        title: "Share fixtures across language implementations",
        rationale:
          "A common corpus makes TypeScript and Dart behavior directly comparable.",
      },
      {
        title: "Publish optional search adapters",
        rationale:
          "Consumers can integrate Bangla-aware tokenization with their chosen engine without adding those engines to the core runtime.",
      },
    ],
    implementation: [
      "Provides normalization, search-key, grapheme, and tokenization APIs in TypeScript and Dart.",
      "Adds optional adapters for Orama, Lunr, MiniSearch, FlexSearch, and SQLite FTS5.",
      "Uses generated Unicode property tables and shared public fixtures to document edge cases.",
    ],
    evidence: [
      {
        label: "Source and technical rationale",
        url: "https://github.com/JehadurRE/bangla-normalize",
        kind: "repository",
      },
      {
        label: "TypeScript package",
        url: "https://www.npmjs.com/package/bangla-normalize",
        kind: "package",
      },
      {
        label: "Dart package",
        url: "https://pub.dev/packages/bangla_normalize",
        kind: "package",
      },
    ],
    outcomes: [
      {
        statement:
          "The TypeScript and Dart implementations are published in their respective public package registries from the same source repository.",
        evidence: {
          label: "Dart package metadata",
          url: "https://pub.dev/packages/bangla_normalize",
          kind: "package",
        },
      },
      {
        statement:
          "A public playground exposes normalization, search-key, and grapheme behavior without requiring installation.",
        evidence: {
          label: "Interactive playground",
          url: "https://bangla-normalize.vercel.app",
          kind: "live",
        },
      },
    ],
    media: [
      {
        kind: "screenshot",
        src: "/case-studies/bangla-normalize-before-after-1600.webp",
        sources: [
          {
            src: "/case-studies/bangla-normalize-before-after-960.webp",
            width: 960,
            type: "image/webp",
          },
          {
            src: "/case-studies/bangla-normalize-before-after-1600.webp",
            width: 1600,
            type: "image/webp",
          },
        ],
        alt: "Before-and-after comparison where visually equivalent Bangla strings use different code points until normalization, followed by full-text search examples with and without Bangla-aware adapters.",
        width: 1600,
        height: 1121,
        caption:
          "The repository fixture connects the Unicode storage problem to the separate full-text-search adapter decision.",
        evidence: {
          label: "Comparison source in the repository",
          url: "https://github.com/JehadurRE/bangla-normalize/blob/main/docs/images/before-after-problem.png",
          kind: "repository",
        },
      },
      {
        kind: "code",
        language: "TypeScript",
        sourcePath: "packages/bangla-normalize/src/search_key.ts",
        code: `const DEFAULTS: Required<SearchKeyOptions> = {
  sibilants: false,
  nasals: false,
  vowelLength: false,
  khandaTa: false,
  digits: true,
  punctuation: true,
  stripJoiners: true,
};`,
        caption:
          "The default search key keeps letter-changing folds disabled; callers must opt into those lossy spelling variants.",
        evidence: {
          label: "search_key.ts, lines 33–42",
          url: "https://github.com/JehadurRE/bangla-normalize/blob/main/packages/bangla-normalize/src/search_key.ts#L33-L42",
          kind: "repository",
        },
      },
    ],
  },
  {
    slug: "onnesha-assist",
    projectSlug: "onnesha-assist",
    context:
      "Academies and training cohorts need an institutional workflow for candidate rosters, live examinations, merit evaluation, and verifiable results.",
    problem:
      "The product combines host-controlled exam state, candidate identity, regional ranking, proctoring signals, and certificate verification in one full-stack application.",
    role:
      "Repository owner and implementation author for the public work-in-progress application.",
    constraints: [
      "The public repository is explicitly work in progress and must not be presented as a finished production service.",
      "Existing routes do not by themselves prove that every documented portal feature is complete.",
      "The repository does not identify a verified public production URL.",
    ],
    decisions: [
      {
        title: "Use institutional domain language",
        rationale:
          "Candidate, session, host, merit gazette, and certificate concepts reflect the intended academy workflow more accurately than game terminology.",
      },
      {
        title: "Model a PIN-gated live session",
        rationale:
          "The host and candidate routes can share explicit lobby, question, leaderboard, and completion phases.",
      },
      {
        title: "Keep maturity limits visible",
        rationale:
          "The repository README distinguishes implemented routes from later plans and states that no production URL is verified.",
      },
    ],
    implementation: [
      "Uses React, TypeScript, TanStack Start, TanStack Router, TanStack Query, and Vite.",
      "Defines routes for candidate play, hosting, administration, portals, and certificate verification.",
      "Uses a browser-compatible SQLite implementation and includes test, type-check, build, lint, and formatting scripts.",
    ],
    evidence: [
      {
        label: "Source, stack, and status",
        url: "https://github.com/JehadurRE/OnneshaAssist",
        kind: "repository",
      },
    ],
    outcomes: [
      {
        statement:
          "The public repository documents the implemented route surface while clearly labelling the product as work in progress and the production URL as unverified.",
        evidence: {
          label: "Repository status",
          url: "https://github.com/JehadurRE/OnneshaAssist",
          kind: "repository",
        },
      },
    ],
    media: [],
  },
] satisfies readonly CaseStudyInput[];
