import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { contentRepository } from "@/content";
import { formatPortfolioDate } from "@/lib/journey";
import { canonicalUrl, socialMetadata } from "@/lib/seo";
import {
  getWritingEntry,
  getWritingSourceUrl,
  publishedWritingJsonLd,
  serializeWritingJsonLd,
  sortWritingEntries,
  writingStatusLabels,
} from "@/lib/writing";
import styles from "../writing.module.css";

type WritingDetailProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return contentRepository.writing.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WritingDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getWritingEntry(contentRepository.writing, slug);
  if (!entry) notFound();

  const sourceUrl = getWritingSourceUrl(entry);
  const canonical = sourceUrl ?? canonicalUrl(`/writing/${entry.slug}`);
  const title = `${entry.title} | Writing`;

  return {
    title,
    description: entry.summary,
    alternates: { canonical },
    ...socialMetadata(
      entry.status === "published"
        ? {
            title,
            description: entry.summary,
            type: "article",
            url: canonical,
            publishedTime: entry.publicationDate,
            authors: [contentRepository.profileFacts[0].name],
            tags: entry.topics,
          }
        : {
            title,
            description: entry.summary,
            type: "website",
            url: canonical,
          },
    ),
  };
}

export default async function WritingDetailPage({ params }: WritingDetailProps) {
  const { slug } = await params;
  const entry = getWritingEntry(contentRepository.writing, slug);
  if (!entry) notFound();

  const sourceUrl = getWritingSourceUrl(entry);
  const canonical = sourceUrl ?? canonicalUrl(`/writing/${entry.slug}`);
  const jsonLd = publishedWritingJsonLd(
    entry,
    contentRepository.profileFacts[0].name,
    canonical,
  );
  const relatedEntries = sortWritingEntries(contentRepository.writing).filter(
    (candidate) => candidate.slug !== entry.slug,
  );

  return (
    <article className={`${styles.detailPage} page-container`}>
      {jsonLd ? (
        <script
          dangerouslySetInnerHTML={{ __html: serializeWritingJsonLd(jsonLd) }}
          type="application/ld+json"
        />
      ) : null}

      <Link className={styles.backLink} href="/writing">
        Back to writing index
      </Link>

      <header className={styles.detailHero}>
        <div>
          <p className={styles.detailContext}>Writing record</p>
          <h1>{entry.title}</h1>
        </div>
        <div>
          <p className={styles.detailStatus}>{writingStatusLabels[entry.status]}</p>
        </div>
      </header>

      <div className={styles.detailGrid}>
        <div>
          <p className={styles.detailSummary}>{entry.summary}</p>
          <dl className={styles.detailFacts}>
            <div>
              <dt>Status</dt>
              <dd>{writingStatusLabels[entry.status]}</dd>
            </div>
            {entry.status === "published" ? (
              <div>
                <dt>Published</dt>
                <dd>
                  <time dateTime={entry.publicationDate}>
                    {formatPortfolioDate(entry.publicationDate)}
                  </time>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Topics</dt>
              <dd>{entry.topics.join(", ")}</dd>
            </div>
          </dl>
        </div>

        <aside className={styles.sourcePanel} aria-labelledby="writing-source-title">
          <p className={styles.sourceLabel}>Source boundary</p>
          <h2 id="writing-source-title">
            {sourceUrl ? "Read the complete article at its source" : "No published source yet"}
          </h2>
          <p>
            {sourceUrl
              ? "This portfolio keeps only the verified summary and publication record. It does not reproduce or invent the article body."
              : "This entry is not presented as published until a complete article and verified source are available."}
          </p>
          {sourceUrl ? (
            <>
              <a
                className={styles.sourceLink}
                href={sourceUrl}
                rel="noreferrer noopener"
                target="_blank"
              >
                Open original article
              </a>
              <span className={styles.linkNote}>Opens in a new tab</span>
            </>
          ) : null}
        </aside>
      </div>

      {relatedEntries.length > 0 ? (
        <nav className={styles.related} aria-labelledby="related-writing-title">
          <h2 id="related-writing-title">Other writing records</h2>
          <ul>
            {relatedEntries.map((related) => (
              <li key={related.slug}>
                <Link href={`/writing/${related.slug}`}>{related.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </article>
  );
}
