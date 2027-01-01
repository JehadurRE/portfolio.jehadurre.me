import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export interface SnapshotGithubRepo {
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  isFork: boolean;
  archived: boolean;
  pushedAt: string;
  createdAt: string;
}

export interface SnapshotContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface SnapshotCredlyBadge {
  id: string;
  slug: string;
  title: string;
  issuer: string;
  issuedAt: string;
  imageUrl: string;
  verificationUrl: string;
  description: string;
  skills: string[];
}

export interface SnapshotDevToArticle {
  id: number;
  slug: string;
  title: string;
  summary: string;
  url: string;
  publishedAt: string;
  tags: string[];
  readingTimeMinutes: number;
  reactionsCount: number;
}

export interface SnapshotPublishedPackage {
  name: string;
  registry: "npm" | "pub.dev" | "pypi" | "vscode" | "chrome-web-store";
  version: string;
  description: string;
  url: string;
  publishedAt?: string;
}

export interface LivePortfolioSnapshot {
  schemaVersion: 1;
  syncedAt: string;
  github: {
    username: string;
    name: string;
    bio: string;
    company: string;
    location: string;
    publicRepos: number;
    followers: number;
    following: number;
    totalStars: number;
    authoredRepoCount: number;
    contributionsLastYear: number;
    contributionDays: SnapshotContributionDay[];
    repos: SnapshotGithubRepo[];
  };
  credly: {
    username: string;
    profileUrl: string;
    badges: SnapshotCredlyBadge[];
  };
  devto: {
    username: string;
    profileUrl: string;
    articles: SnapshotDevToArticle[];
  };
  packages: SnapshotPublishedPackage[];
}

const GITHUB_USER = "JehadurRE";
const CREDLY_USER = "jehadurre";
const DEVTO_USER = "jehadurre";
const NPM_MAINTAINER = "jehadurre";
const PUB_PUBLISHER = "jehadurre.me";
const PYPI_PACKAGES = ["arb-metadata-tools"] as const;

const STATIC_MARKETPLACE_PACKAGES: SnapshotPublishedPackage[] = [
  {
    name: "JehadurRE.markdown-to-google-docs",
    registry: "vscode",
    version: "latest",
    description:
      "VS Code extension (md2gdocs) that converts Markdown to formatted Google Docs in one shortcut.",
    url: "https://marketplace.visualstudio.com/items?itemName=JehadurRE.markdown-to-google-docs",
  },
  {
    name: "RightClick Unchained",
    registry: "chrome-web-store",
    version: "MV3",
    description:
      "Manifest V3 privacy-first Chrome extension that restores right-click, selection, copy, and paste on restricted sites.",
    url: "https://chromewebstore.google.com/detail/rightclick-unchained-abso/adhlcpbcflhkeenbcadbjldfdgbnnbdd",
  },
];

const SNAPSHOT_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../content/generated/live-snapshot.json",
);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

async function fetchJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "jehadurre-portfolio-sync/1.0",
        Accept: "application/json",
        ...headers,
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchText(url: string, headers: Record<string, string> = {}): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; jehadurre-portfolio-sync/1.0)",
        ...headers,
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function readExistingSnapshot(): LivePortfolioSnapshot | null {
  if (!existsSync(SNAPSHOT_PATH)) return null;
  try {
    return JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8")) as LivePortfolioSnapshot;
  } catch {
    return null;
  }
}

async function syncGitHub(
  fallback?: LivePortfolioSnapshot["github"],
): Promise<LivePortfolioSnapshot["github"]> {
  const token = process.env.GITHUB_TOKEN;
  const authHeaders: Record<string, string> = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  try {
    const user = await fetchJson<{
      name?: string;
      bio?: string;
      company?: string;
      location?: string;
      public_repos?: number;
      followers?: number;
      following?: number;
    }>(`https://api.github.com/users/${GITHUB_USER}`, authHeaders);

    const rawRepos = await fetchJson<
      Array<{
        name: string;
        full_name: string;
        description: string | null;
        html_url: string;
        homepage: string | null;
        language: string | null;
        stargazers_count: number;
        forks_count: number;
        topics?: string[];
        fork: boolean;
        archived: boolean;
        pushed_at: string;
        created_at: string;
      }>
    >(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&direction=desc`,
      authHeaders,
    );

    const repos: SnapshotGithubRepo[] = rawRepos
      .map((repo) => ({
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        url: repo.html_url,
        homepage: repo.homepage?.trim() ? repo.homepage.trim() : null,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        topics: [...(repo.topics ?? [])].sort(),
        isFork: repo.fork,
        archived: repo.archived,
        pushedAt: repo.pushed_at.slice(0, 10),
        createdAt: repo.created_at.slice(0, 10),
      }))
      .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt) || a.name.localeCompare(b.name));

    const authoredRepos = repos.filter((repo) => !repo.isFork);
    const totalStars = authoredRepos.reduce((sum, repo) => sum + repo.stars, 0);

    let contributionDays: SnapshotContributionDay[] = fallback?.contributionDays ?? [];
    let contributionsLastYear = fallback?.contributionsLastYear ?? 0;

    try {
      const contribHtml = await fetchText(
        `https://github.com/users/${GITHUB_USER}/contributions`,
      );
      const totalMatch = /([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/iu.exec(contribHtml);
      if (totalMatch) {
        contributionsLastYear = Number(totalMatch[1].replaceAll(",", ""));
      }

      const dayMatches = [
        ...contribHtml.matchAll(
          /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/gu,
        ),
      ];
      const countById = new Map<string, number>();
      for (const match of contribHtml.matchAll(
        /for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)</gu,
      )) {
        const [, id, text] = match;
        const countMatch = /^(\d+)\s+contribution/iu.exec(text.trim());
        countById.set(id, countMatch ? Number(countMatch[1]) : 0);
      }

      const cellMatches = [
        ...contribHtml.matchAll(
          /id="(contribution-day-component-[^"]+)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/gu,
        ),
      ];

      if (cellMatches.length > 0) {
        contributionDays = cellMatches
          .map(([, id, date, level]) => ({
            date,
            count: countById.get(id) ?? Number(level),
            level: Number(level) as 0 | 1 | 2 | 3 | 4,
          }))
          .sort((a, b) => a.date.localeCompare(b.date));
        if (contributionsLastYear === 0) {
          contributionsLastYear = contributionDays.reduce((sum, day) => sum + day.count, 0);
        }
      } else if (dayMatches.length > 0) {
        contributionDays = dayMatches
          .map(([, date, level]) => ({
            date,
            count: Number(level),
            level: Number(level) as 0 | 1 | 2 | 3 | 4,
          }))
          .sort((a, b) => a.date.localeCompare(b.date));
      }
    } catch (error) {
      console.warn("[sync] GitHub contribution calendar skipped:", (error as Error).message);
    }

    return {
      username: GITHUB_USER,
      name: user.name ?? "Jehadur Rahman Emran",
      bio:
        user.bio ??
        "Software engineer from Bangladesh (AUST). I build Bangla/Unicode tools, Flutter & TypeScript libraries, and AI plugins.",
      company: user.company ?? "Cloud Connect AI",
      location: user.location ?? "Dhaka, Bangladesh",
      publicRepos: user.public_repos ?? repos.length,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      totalStars,
      authoredRepoCount: authoredRepos.length,
      contributionsLastYear,
      contributionDays,
      repos,
    };
  } catch (error) {
    console.warn("[sync] GitHub API failed, preserving fallback:", (error as Error).message);
    if (fallback) return fallback;
    throw error;
  }
}

async function syncCredly(
  fallback?: LivePortfolioSnapshot["credly"],
): Promise<LivePortfolioSnapshot["credly"]> {
  try {
    const response = await fetchJson<{
      data: Array<{
        id: string;
        issued_at_date: string;
        issuer?: {
          entities?: Array<{ entity?: { name?: string } }>;
        };
        badge_template: {
          name: string;
          description?: string;
          image_url: string;
          skills?: Array<{ name: string }>;
        };
      }>;
    }>(`https://www.credly.com/users/${CREDLY_USER}/badges.json`);

    const badges: SnapshotCredlyBadge[] = (response.data ?? [])
      .map((item) => {
        const issuer =
          item.issuer?.entities?.[0]?.entity?.name?.trim() || "Credly Issuer";
        const title = item.badge_template.name.trim();
        return {
          id: item.id,
          slug: `credly-${slugify(title)}`,
          title,
          issuer,
          issuedAt: item.issued_at_date.slice(0, 10),
          imageUrl: item.badge_template.image_url,
          verificationUrl: `https://www.credly.com/badges/${item.id}/public_url`,
          description: (item.badge_template.description ?? "").trim(),
          skills: (item.badge_template.skills ?? [])
            .map((skill) => skill.name.trim())
            .filter(Boolean),
        };
      })
      .sort(
        (a, b) =>
          b.issuedAt.localeCompare(a.issuedAt) || a.title.localeCompare(b.title),
      );

    return {
      username: CREDLY_USER,
      profileUrl: `https://www.credly.com/users/${CREDLY_USER}`,
      badges,
    };
  } catch (error) {
    console.warn("[sync] Credly API failed, preserving fallback:", (error as Error).message);
    if (fallback) return fallback;
    return {
      username: CREDLY_USER,
      profileUrl: `https://www.credly.com/users/${CREDLY_USER}`,
      badges: [],
    };
  }
}

async function syncDevTo(
  fallback?: LivePortfolioSnapshot["devto"],
): Promise<LivePortfolioSnapshot["devto"]> {
  try {
    const rawArticles = await fetchJson<
      Array<{
        id: number;
        slug: string;
        title: string;
        description: string;
        url: string;
        published_at: string;
        tag_list?: string[];
        reading_time_minutes?: number;
        public_reactions_count?: number;
      }>
    >(`https://dev.to/api/articles?username=${DEVTO_USER}&per_page=100`);

    const articles: SnapshotDevToArticle[] = rawArticles
      .map((article) => ({
        id: article.id,
        slug: slugify(article.title).slice(0, 72).replace(/-+$/gu, ""),
        title: article.title.replace(/\s+/gu, " ").trim(),
        summary: (article.description || article.title).replace(/\s+/gu, " ").trim(),
        url: article.url,
        publishedAt: article.published_at.slice(0, 10),
        tags: (article.tag_list ?? [])
          .map((tag) => tag.replace(/\s+/gu, "").replace(/newline/giu, "").trim())
          .filter(Boolean),
        readingTimeMinutes: article.reading_time_minutes ?? 4,
        reactionsCount: article.public_reactions_count ?? 0,
      }))
      .sort(
        (a, b) =>
          b.publishedAt.localeCompare(a.publishedAt) ||
          a.title.localeCompare(b.title),
      );

    return {
      username: DEVTO_USER,
      profileUrl: `https://dev.to/${DEVTO_USER}`,
      articles,
    };
  } catch (error) {
    console.warn("[sync] DEV.to API failed, preserving fallback:", (error as Error).message);
    if (fallback) return fallback;
    return {
      username: DEVTO_USER,
      profileUrl: `https://dev.to/${DEVTO_USER}`,
      articles: [],
    };
  }
}

async function syncPackages(
  fallback?: SnapshotPublishedPackage[],
): Promise<SnapshotPublishedPackage[]> {
  const packages: SnapshotPublishedPackage[] = [];

  try {
    const npm = await fetchJson<{
      objects: Array<{
        package: {
          name: string;
          version: string;
          description?: string;
          date?: string;
          links?: { npm?: string };
        };
      }>;
    }>(`https://registry.npmjs.org/-/v1/search?text=maintainer:${NPM_MAINTAINER}&size=50`);

    for (const item of npm.objects ?? []) {
      const pkg = item.package;
      packages.push({
        name: pkg.name,
        registry: "npm",
        version: pkg.version,
        description: (pkg.description ?? "").trim(),
        url: pkg.links?.npm ?? `https://www.npmjs.com/package/${pkg.name}`,
        publishedAt: pkg.date?.slice(0, 10),
      });
    }
  } catch (error) {
    console.warn("[sync] npm registry failed:", (error as Error).message);
    if (fallback) {
      packages.push(...fallback.filter((pkg) => pkg.registry === "npm"));
    }
  }

  try {
    const pubHtml = await fetchText(
      `https://pub.dev/publishers/${PUB_PUBLISHER}/packages`,
    );
    const pubNames = [
      ...new Set(
        [...pubHtml.matchAll(/href="\/packages\/([a-z0-9_]+)"/gu)].map((match) => match[1]),
      ),
    ].sort();

    for (const name of pubNames) {
      const meta = await fetchJson<{
        latest: {
          version: string;
          published?: string;
          pubspec?: { description?: string };
        };
      }>(`https://pub.dev/api/packages/${name}`);

      packages.push({
        name,
        registry: "pub.dev",
        version: meta.latest.version,
        description: (meta.latest.pubspec?.description ?? "").trim(),
        url: `https://pub.dev/packages/${name}`,
        publishedAt: meta.latest.published?.slice(0, 10),
      });
    }
  } catch (error) {
    console.warn("[sync] pub.dev failed:", (error as Error).message);
    if (fallback) {
      packages.push(...fallback.filter((pkg) => pkg.registry === "pub.dev"));
    }
  }

  for (const pypiName of PYPI_PACKAGES) {
    try {
      const meta = await fetchJson<{
        info: {
          name: string;
          version: string;
          summary?: string;
          project_url?: string;
        };
      }>(`https://pypi.org/pypi/${pypiName}/json`);

      packages.push({
        name: meta.info.name,
        registry: "pypi",
        version: meta.info.version,
        description: (meta.info.summary ?? "").trim(),
        url: meta.info.project_url ?? `https://pypi.org/project/${pypiName}/`,
      });
    } catch (error) {
      console.warn(`[sync] PyPI ${pypiName} failed:`, (error as Error).message);
      if (fallback) {
        packages.push(
          ...fallback.filter((pkg) => pkg.registry === "pypi" && pkg.name === pypiName),
        );
      }
    }
  }

  packages.push(...STATIC_MARKETPLACE_PACKAGES);

  const unique = new Map<string, SnapshotPublishedPackage>();
  for (const pkg of packages) {
    unique.set(`${pkg.registry}:${pkg.name}`, pkg);
  }

  return [...unique.values()].sort(
    (a, b) => a.registry.localeCompare(b.registry) || a.name.localeCompare(b.name),
  );
}

export async function syncPortfolioData(
  options: { write?: boolean } = { write: true },
): Promise<LivePortfolioSnapshot> {
  const existing = readExistingSnapshot();

  const [github, credly, devto, packages] = await Promise.all([
    syncGitHub(existing?.github),
    syncCredly(existing?.credly),
    syncDevTo(existing?.devto),
    syncPackages(existing?.packages),
  ]);

  const nextPayloadWithoutTimestamp = {
    schemaVersion: 1 as const,
    github,
    credly,
    devto,
    packages,
  };

  const existingPayloadWithoutTimestamp = existing
    ? {
        schemaVersion: existing.schemaVersion,
        github: existing.github,
        credly: existing.credly,
        devto: existing.devto,
        packages: existing.packages,
      }
    : null;

  const unchanged =
    existingPayloadWithoutTimestamp !== null &&
    JSON.stringify(existingPayloadWithoutTimestamp) ===
      JSON.stringify(nextPayloadWithoutTimestamp);

  const snapshot: LivePortfolioSnapshot = {
    schemaVersion: 1,
    syncedAt: unchanged && existing ? existing.syncedAt : new Date().toISOString().slice(0, 10),
    github,
    credly,
    devto,
    packages,
  };

  if (options.write !== false) {
    mkdirSync(dirname(SNAPSHOT_PATH), { recursive: true });
    writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  }

  return snapshot;
}

async function main() {
  try {
    const snapshot = await syncPortfolioData({ write: true });
    console.log(
      `[sync] Portfolio snapshot ready (${snapshot.syncedAt}): ` +
        `${snapshot.github.repos.length} GitHub repos (${snapshot.github.contributionsLastYear} contributions/yr), ` +
        `${snapshot.credly.badges.length} Credly badges, ` +
        `${snapshot.devto.articles.length} DEV.to articles, ` +
        `${snapshot.packages.length} published packages.`,
    );
  } catch (error) {
    console.error("[sync] Sync failed without modifying valid repository content:", error);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main();
}
