import { contentRepository } from "../content";

const urls = new Set<string>();

function addUrl(url: string): void {
  if (url.startsWith("https://")) urls.add(url);
}

for (const social of contentRepository.socialLinks) addUrl(social.url);
for (const project of [
  ...contentRepository.authoredProjects,
  ...contentRepository.contributions,
]) {
  project.evidence.forEach(({ url }) => addUrl(url));
}
for (const caseStudy of contentRepository.caseStudies) {
  caseStudy.evidence.forEach(({ url }) => addUrl(url));
  caseStudy.outcomes.forEach(({ evidence }) => addUrl(evidence.url));
}
for (const research of contentRepository.researchOutputs) {
  research.evidence.forEach(({ url }) => addUrl(url));
}
for (const credential of contentRepository.credentials) {
  if (credential.verification) addUrl(credential.verification.url);
}
for (const entry of contentRepository.journeyEntries) {
  entry.evidence?.forEach(({ url }) => addUrl(url));
}
for (const entry of contentRepository.writing) {
  entry.evidence?.forEach(({ url }) => addUrl(url));
}

const protectedHosts = new Set([
  "www.linkedin.com",
  "www.npmjs.com",
  "www.researchgate.net",
  "scholar.google.com",
  "www.credly.com",
  "x.com",
  "marketplace.visualstudio.com",
  "chromewebstore.google.com",
  "hashnode.com",
  "bsky.app",
  "titc.com.au",
  "media.geeksforgeeks.org",
]);
const protectedStatuses = new Set([401, 403, 429, 999]);
// Published knowingly: this official result list is only served with an expired
// TLS certificate. Any other error for it still fails.
const expiredCertificateUrls = new Set([
  "https://registration.bditec.gov.bd/results/Result_Apr_2023.pdf",
]);
const failures: string[] = [];

for (const url of [...urls].sort()) {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "jehadurre.me-content-link-check/1.0",
        Range: "bytes=0-2047",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
    });

    const host = new URL(url).hostname;
    if (response.ok || (protectedHosts.has(host) && protectedStatuses.has(response.status))) {
      const note = response.ok ? "ok" : "bot-protected";
      console.log(`${response.status} ${note} ${url}`);
    } else {
      failures.push(`${response.status} ${url}`);
    }
  } catch (error) {
    const cause = error instanceof Error ? (error.cause as { code?: string } | undefined) : undefined;
    if (expiredCertificateUrls.has(url) && cause?.code === "CERT_HAS_EXPIRED") {
      console.warn(`--- expired-certificate (content not re-checked) ${url}`);
    } else {
      failures.push(`${url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

if (failures.length > 0) {
  throw new Error(`Public link verification failed:\n${failures.join("\n")}`);
}

console.log(`Verified ${urls.size} unique public links.`);
