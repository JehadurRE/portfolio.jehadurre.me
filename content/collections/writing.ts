import type { WritingInput } from "../schemas";

export const writing = [
  {
    slug: "bijoy-converter-font-awareness",
    title:
      "I built a Bijoy Unicode converter that leaves your English (and your .docx fonts) alone",
    summary:
      "An implementation note on font-aware conversion for mixed Bijoy and Latin text in Word documents.",
    topics: ["Bangla", "Unicode", "TypeScript", "document processing"],
    status: "published",
    publicationDate: "2026-11-20",
    evidence: [
      {
        label: "Read on DEV Community",
        url: "https://dev.to/jehadurre/i-built-a-bijoy-unicode-converter-that-leaves-your-english-and-your-docx-fonts-alone-26j4",
        kind: "article",
      },
    ],
  },
  {
    slug: "bangla-search-normalization",
    title:
      "Why Bangla search fails in Orama, Lunr, MiniSearch, FlexSearch and SQLite FTS5, and how bangla-normalize 0.2.0 fixes it",
    summary:
      "A technical explanation of Bangla tokenization and normalization behavior across several search engines.",
    topics: ["Bangla", "search", "Unicode", "SQLite FTS5"],
    status: "published",
    publicationDate: "2026-12-11",
    evidence: [
      {
        label: "Read on DEV Community",
        url: "https://dev.to/jehadurre/why-bangla-search-fails-in-orama-lunr-minisearch-flexsearch-and-sqlite-fts5-and-how-5e7j",
        kind: "article",
      },
    ],
  },
  {
    slug: "relaywire-agent-handoffs",
    title:
      "My two AI agents couldn't talk to each other. So I built them a relay: introducing relaywire",
    summary:
      "A design note on using MCP and signed webhooks to coordinate task handoffs between AI agents.",
    topics: ["AI agents", "MCP", "webhooks", "developer infrastructure"],
    status: "published",
    publicationDate: "2026-12-19",
    evidence: [
      {
        label: "Read on DEV Community",
        url: "https://dev.to/jehadurre/my-two-ai-agents-couldnt-talk-to-each-other-so-i-built-them-a-relay-introducing-relaywire-2iop",
        kind: "article",
      },
    ],
  },
  {
    slug: "rattle-diagram-compilers",
    title:
      "Three diagram compilers in 100% Rattle: what I learned building rattle-mermaid, rattle-plantuml and rattle-erd",
    summary:
      "Engineering notes from building native command-line renderers for Mermaid, PlantUML sequence diagrams, and database schemas.",
    topics: ["Rattle", "CLI", "diagram rendering", "developer tools"],
    status: "published",
    publicationDate: "2026-12-24",
    evidence: [
      {
        label: "Read on DEV Community",
        url: "https://dev.to/jehadurre/three-diagram-compilers-in-100-rattle-what-i-learned-building-rattle-mermaid-rattle-plantuml-and-36l9",
        kind: "article",
      },
    ],
  },
] satisfies readonly WritingInput[];
