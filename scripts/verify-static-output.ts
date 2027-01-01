import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { contentRepository } from "../content";

const OUT_DIR = resolve("out");

const SECRET_PATTERNS: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  { name: "GitHub classic PAT", pattern: /\bghp_[A-Za-z0-9]{20,}\b/u },
  { name: "GitHub fine-grained PAT", pattern: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/u },
  { name: "AWS access key", pattern: /\bAKIA[0-9A-Z]{16}\b/u },
  { name: "OpenAI-style secret key", pattern: /\bsk-(?:proj|live|test)-[A-Za-z0-9_-]{20,}\b/u },
  { name: "Private PEM key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/u },
  { name: "Private mobile phone number", pattern: /8801788242956/u },
];

const TEXT_EXTENSIONS = new Set([".html", ".js", ".json", ".xml", ".txt", ".css"]);

function collectFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      files.push(...collectFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function assertOutputExists(relativePath: string, failures: string[]): void {
  const target = join(OUT_DIR, relativePath);
  if (!existsSync(target)) {
    failures.push(`Missing required static output artifact: out/${relativePath}`);
  }
}

export function verifyStaticOutput(): void {
  if (!existsSync(OUT_DIR)) {
    throw new Error("Static export directory `out/` does not exist. Run `pnpm build` first.");
  }

  const failures: string[] = [];

  const requiredFiles = [
    "index.html",
    "work/index.html",
    "research/index.html",
    "writing/index.html",
    "rss.xml",
    "sitemap.xml",
    "robots.txt",
    "resume.pdf",
    "llms.txt",
    "social-preview.png",
    "model/JehadurRE.glb",
    "animations/Idle.fbx",
  ];

  for (const file of requiredFiles) {
    assertOutputExists(file, failures);
  }

  for (const project of [
    ...contentRepository.authoredProjects,
    ...contentRepository.contributions,
  ]) {
    assertOutputExists(`work/${project.slug}/index.html`, failures);
  }

  for (const output of contentRepository.researchOutputs) {
    assertOutputExists(`research/${output.slug}/index.html`, failures);
  }

  for (const entry of contentRepository.writing) {
    assertOutputExists(`writing/${entry.slug}/index.html`, failures);
  }

  const allFiles = collectFiles(OUT_DIR);
  let scannedTextFiles = 0;

  for (const filePath of allFiles) {
    if (!TEXT_EXTENSIONS.has(extname(filePath).toLowerCase())) continue;
    scannedTextFiles += 1;
    const contents = readFileSync(filePath, "utf8");
    for (const rule of SECRET_PATTERNS) {
      if (rule.pattern.test(contents)) {
        failures.push(`Sensitive pattern (${rule.name}) detected in ${filePath}`);
      }
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `Static output verification failed (${failures.length} issue${failures.length === 1 ? "" : "s"}):\n` +
        failures.map((issue) => `- ${issue}`).join("\n"),
    );
  }

  console.log(
    `Verified static output: all ${requiredFiles.length} core artifacts, ` +
      `${contentRepository.authoredProjects.length + contentRepository.contributions.length} work routes, ` +
      `${contentRepository.researchOutputs.length} research routes, ` +
      `${contentRepository.writing.length} writing routes, and ${scannedTextFiles} files scanned clean.`,
  );
}

verifyStaticOutput();
