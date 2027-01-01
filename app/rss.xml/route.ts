import { contentRepository } from "@/content";
import { canonicalUrl } from "@/lib/seo";
import { getWritingSourceUrl, sortWritingEntries } from "@/lib/writing";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const profile = contentRepository.profileFacts[0];
  const site = canonicalUrl("/");
  const feedUrl = canonicalUrl("/rss.xml");
  const published = sortWritingEntries(contentRepository.writing).filter(
    (entry) => entry.status === "published",
  );

  const items = published
    .map((entry) => {
      const link = entry.localMarkdownFile
        ? canonicalUrl(`/writing/${entry.slug}`)
        : (getWritingSourceUrl(entry) ?? canonicalUrl(`/writing/${entry.slug}`));
      const pubDate = new Date(`${entry.publicationDate}T00:00:00Z`).toUTCString();

      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(entry.summary)}</description>`,
        ...entry.topics.map(
          (topic) => `      <category>${escapeXml(topic)}</category>`,
        ),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(profile.name)} — Engineering Writing</title>`,
    `    <link>${escapeXml(site)}</link>`,
    `    <description>${escapeXml(profile.headline)}</description>`,
    "    <language>en-us</language>",
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
