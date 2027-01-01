import type { Metadata } from "next";
import Link from "next/link";
import { contentRepository } from "@/content";
import { formatPortfolioDate } from "@/lib/journey";
import { canonicalUrl, socialMetadata } from "@/lib/seo";
import { sortWritingEntries, writingStatusLabels } from "@/lib/writing";
import styles from "./writing.module.css";

const title = "Writing | Jehadur Rahman Emran";
const description =
  "Published implementation notes by Jehadur Rahman Emran on Bangla and Unicode software, search, AI-agent infrastructure, and developer tools.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: canonicalUrl("/writing"),
  },
  ...socialMetadata({
    title,
    description,
    type: "website",
    url: canonicalUrl("/writing"),
  }),
};

export default function WritingPage() {
  const entries = sortWritingEntries(contentRepository.writing);

  return (
    <>
      <header className={styles.indexHero}>
        <div className="page-container">
          <p className={styles.context}>Writing index</p>
          <h1>Engineering notes, with the source kept in view.</h1>
          <p>
            Summaries and publication details are maintained here. Complete article bodies
            remain with their verified publishers.
          </p>
        </div>
      </header>

      <div className={`${styles.indexMain} page-container`}>
        <div className={styles.indexIntroduction}>
          <p>{entries.length} writing {entries.length === 1 ? "record" : "records"}</p>
          <p>
            Every published record links to its original article. No article body is
            reproduced or inferred in this portfolio.
          </p>
        </div>

        {entries.length > 0 ? (
          <ol className={styles.records} aria-label="Writing records">
            {entries.map((entry) => (
              <li className={styles.record} data-status={entry.status} key={entry.slug}>
                <article aria-labelledby={`writing-${entry.slug}`}>
                  <div className={styles.recordDate}>
                    {entry.status === "published" ? (
                      <time dateTime={entry.publicationDate}>
                        {formatPortfolioDate(entry.publicationDate)}
                      </time>
                    ) : (
                      <span>{writingStatusLabels[entry.status]}</span>
                    )}
                  </div>

                  <div className={styles.recordBody}>
                    <p className={styles.status}>{writingStatusLabels[entry.status]}</p>
                    <h2 id={`writing-${entry.slug}`}>{entry.title}</h2>
                    <p className={styles.summary}>{entry.summary}</p>
                    <ul className={styles.topics} aria-label={`${entry.title} topics`}>
                      {entry.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                    <Link className={styles.recordLink} href={`/writing/${entry.slug}`}>
                      Read writing record
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        ) : (
          <section className={styles.emptyState} aria-labelledby="writing-empty-title">
            <h2 id="writing-empty-title">No verified writing is listed yet</h2>
            <p>
              Writing will appear here after its publication details and source link are
              verified.
            </p>
          </section>
        )}
      </div>
    </>
  );
}
