import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; code: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

/**
 * Parses a local blog markdown file under `content/blog/` into safe structured
 * blocks for static rendering without dangerouslySetInnerHTML.
 */
export function loadLocalBlogBlocks(filename: string): MarkdownBlock[] | null {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/gu, "");
  const filePath = resolve(process.cwd(), "content", "blog", safeName);
  if (!existsSync(filePath)) return null;

  const raw = readFileSync(filePath, "utf8").replace(/\r\n/gu, "\n");
  // Strip YAML frontmatter
  const withoutFrontmatter = raw.startsWith("---\n")
    ? raw.slice(raw.indexOf("\n---\n", 4) + 5)
    : raw;

  const lines = withoutFrontmatter.split("\n");
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim() || "text";
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", language, code: codeLines.join("\n") });
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/u.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      const text = headingMatch[2].trim();
      // Skip duplicate top H1 since the page header renders the H1
      if (level !== 1 || blocks.length > 0) {
        blocks.push({ type: "heading", level, text });
      }
      index += 1;
      continue;
    }

    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("> ")) {
        quoteLines.push(lines[index].trim().slice(2));
        index += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    if (/^[-*+]\s+/u.test(trimmed) || /^\d+\.\s+/u.test(trimmed)) {
      const items: string[] = [];
      while (
        index < lines.length &&
        (/^[-*+]\s+/u.test(lines[index].trim()) ||
          /^\d+\.\s+/u.test(lines[index].trim()))
      ) {
        items.push(
          lines[index]
            .trim()
            .replace(/^[-*+]\s+/u, "")
            .replace(/^\d+\.\s+/u, ""),
        );
        index += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() !== "" &&
      !lines[index].trim().startsWith("#") &&
      !lines[index].trim().startsWith("```") &&
      !lines[index].trim().startsWith("> ") &&
      !/^[-*+]\s+/u.test(lines[index].trim()) &&
      !/^\d+\.\s+/u.test(lines[index].trim())
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
    }
  }

  return blocks;
}
