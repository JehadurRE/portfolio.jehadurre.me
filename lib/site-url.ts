const DEFAULT_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DEFAULT_SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gh.jehadurre.me";

export type SiteUrlOptions = {
  absolute?: boolean;
  basePath?: string;
  origin?: string;
};

function normalizeBasePath(basePath: string): string {
  const trimmed = basePath.trim();

  if (trimmed === "" || trimmed === "/") {
    return "";
  }

  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
    throw new TypeError(`basePath must be a root-relative path, received "${basePath}"`);
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

function normalizeInternalPath(path: string): string {
  const trimmed = path.trim();

  if (trimmed === "") {
    return "/";
  }

  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
    throw new TypeError(`siteUrl only accepts internal paths, received "${path}"`);
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/**
 * Builds one base-path-aware URL for routes, public assets, metadata, and JSON-LD.
 * Pass `absolute: true` for metadata and Structured Data URLs.
 */
export function siteUrl(path: string, options: SiteUrlOptions = {}): string {
  const basePath = normalizeBasePath(options.basePath ?? DEFAULT_BASE_PATH);
  const internalPath = normalizeInternalPath(path);
  const suffixIndex = internalPath.search(/[?#]/u);
  const pathname = suffixIndex === -1 ? internalPath : internalPath.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : internalPath.slice(suffixIndex);
  const pathWithoutBase =
    basePath !== "" && (pathname === basePath || pathname.startsWith(`${basePath}/`))
      ? pathname.slice(basePath.length) || "/"
      : pathname;
  const rootedPath = pathWithoutBase === "/" ? `${basePath}/` : `${basePath}${pathWithoutBase}`;
  const relativeUrl = `${rootedPath || "/"}${suffix}`;

  if (!options.absolute) {
    return relativeUrl;
  }

  const origin = new URL(options.origin ?? DEFAULT_SITE_ORIGIN);
  if (origin.protocol !== "https:" || origin.username || origin.password) {
    throw new TypeError("siteUrl origin must be a credential-free HTTPS origin");
  }

  return new URL(relativeUrl, `${origin.origin}/`).toString();
}
