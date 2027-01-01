import { liveSnapshot } from "../live-snapshot";
import type { WritingInput } from "../schemas";

// Preserve canonical short slugs for articles already referenced by capabilities and external links.
const canonicalSlugByUrl: Record<string, string> = {
  "https://dev.to/jehadurre/i-built-a-bijoy-unicode-converter-that-leaves-your-english-and-your-docx-fonts-alone-26j4":
    "bijoy-converter-font-awareness",
  "https://dev.to/jehadurre/why-bangla-search-fails-in-orama-lunr-minisearch-flexsearch-and-sqlite-fts5-and-how-5e7j":
    "bangla-search-normalization",
  "https://dev.to/jehadurre/my-two-ai-agents-couldnt-talk-to-each-other-so-i-built-them-a-relay-introducing-relaywire-2iop":
    "relaywire-agent-handoffs",
  "https://dev.to/jehadurre/three-diagram-compilers-in-100-rattle-what-i-learned-building-rattle-mermaid-rattle-plantuml-and-36l9":
    "rattle-diagram-compilers",
};

const usedSlugs = new Set<string>();

function uniqueSlug(base: string): string {
  const normalized = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .slice(0, 72)
    .replace(/-+$/gu, "");
  let candidate = normalized || "article";
  let suffix = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${normalized}-${suffix}`;
    suffix += 1;
  }
  usedSlugs.add(candidate);
  return candidate;
}

const devToWriting: WritingInput[] = liveSnapshot.devto.articles.map((article) => {
  const preferredSlug = canonicalSlugByUrl[article.url] ?? article.slug;
  const slug = uniqueSlug(preferredSlug);
  const topics =
    article.tags.length > 0 ? article.tags : ["Software Engineering"];

  return {
    slug,
    title: article.title.replace(/\s+/gu, " ").trim(),
    summary: article.summary.replace(/\s+/gu, " ").trim(),
    topics,
    status: "published",
    publicationDate: article.publishedAt,
    readingTimeMinutes: article.readingTimeMinutes,
    sourceLabel: "DEV Community",
    evidence: [
      {
        label: "Read on DEV Community",
        url: article.url,
        kind: "article",
      },
    ],
  };
});

// Full on-site technical articles preserved from content/blog/*.md
const localArticles: WritingInput[] = [
  {
    slug: uniqueSlug("react-dark-mode-system-preference-localstorage"),
    title: "React Dark Mode: System Preference & LocalStorage Guide",
    summary:
      "A comprehensive guide to implementing a robust, zero-flash dark mode in React that honors both operating-system preferences and manual localStorage overrides.",
    topics: ["React", "Dark Mode", "CSS", "Tailwind CSS", "UX"],
    status: "published",
    publicationDate: "2026-08-01",
    readingTimeMinutes: 4,
    sourceLabel: "On-site deep dive",
    localMarkdownFile: "react-dark-mode-system-preference-localstorage.md",
    evidence: [
      {
        label: "View Markdown source on GitHub",
        url: "https://github.com/JehadurRE/portfolio.jehadurre.me/blob/main/content/blog/react-dark-mode-system-preference-localstorage.md",
        kind: "article",
      },
    ],
  },
  {
    slug: uniqueSlug("building-type-safe-supabase-client-react-typescript"),
    title: "Building a Type-Safe Supabase Client in React with TypeScript",
    summary:
      "Patterns for environment validation, generated database types, modular API abstractions, and predictable error handling when integrating Supabase with React and TypeScript.",
    topics: ["React", "TypeScript", "Supabase", "Architecture"],
    status: "published",
    publicationDate: "2026-07-31",
    readingTimeMinutes: 5,
    sourceLabel: "On-site deep dive",
    localMarkdownFile: "building-type-safe-supabase-client-react-typescript.md",
    evidence: [
      {
        label: "View Markdown source on GitHub",
        url: "https://github.com/JehadurRE/portfolio.jehadurre.me/blob/main/content/blog/building-type-safe-supabase-client-react-typescript.md",
        kind: "article",
      },
    ],
  },
  {
    slug: uniqueSlug("the-state-of-web-performance-vite-react"),
    title: "The State of Web Performance: Vite, React, and the Death of Create React App",
    summary:
      "How native ES module dev servers and modern bundlers replaced Create React App and reshaped frontend performance budgets.",
    topics: ["React", "Vite", "Web Performance", "Frontend"],
    status: "published",
    publicationDate: "2026-07-27",
    readingTimeMinutes: 4,
    sourceLabel: "On-site deep dive",
    localMarkdownFile: "the-state-of-web-performance-vite-react.md",
    evidence: [
      {
        label: "View Markdown source on GitHub",
        url: "https://github.com/JehadurRE/portfolio.jehadurre.me/blob/main/content/blog/the-state-of-web-performance-vite-react.md",
        kind: "article",
      },
    ],
  },
];

export const writing: readonly WritingInput[] = [...devToWriting, ...localArticles];
