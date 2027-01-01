import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { contentRepository } from "@/content";
import {
  publishedResearchJsonLd,
  researchStatusLabels,
  researchVenueLabel,
  serializeJsonLd,
} from "@/lib/research";
import { canonicalUrl, socialMetadata } from "@/lib/seo";
import { ResearchProfiles } from "../ResearchCatalog";
import styles from "../research.module.css";

type ResearchDetailProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return contentRepository.researchOutputs.map(({ slug }) => ({ slug }));
}

function findResearchOutput(slug: string) {
  return contentRepository.researchOutputs.find((output) => output.slug === slug);
}

export async function generateMetadata({
  params,
}: ResearchDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const output = findResearchOutput(slug);

  if (!output) notFound();

  const title = `${output.title} | Research`;
  const canonical = canonicalUrl(`/research/${output.slug}`);

  return {
    title,
    description: output.summary,
    authors: output.authors.map((name) => ({ name })),
    alternates: { canonical },
    ...socialMetadata(
      output.status === "published" && output.publicationDate
        ? {
            title,
            description: output.summary,
            type: "article",
            url: canonical,
            publishedTime: output.publicationDate,
          }
        : {
            title,
            description: output.summary,
            type: "website",
            url: canonical,
          },
    ),
  };
}

export default async function ResearchDetailPage({ params }: ResearchDetailProps) {
  const { slug } = await params;
  const output = findResearchOutput(slug);

  if (!output) notFound();

  const canonical = canonicalUrl(`/research/${output.slug}`);
  const jsonLd = publishedResearchJsonLd(output, canonical);
  const relatedOutputs = contentRepository.researchOutputs.filter(
    (candidate) => candidate.slug !== output.slug,
  );

  return (
    <div className={`${styles.detailPage} page-container`}>
      {jsonLd ? (
        <script
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
          type="application/ld+json"
        />
      ) : null}

      <Link className={styles.backLink} href="/research">
        Back to research catalog
      </Link>

      <article aria-labelledby="research-detail-title">
        <header className={styles.detailHero}>
          <div>
            <p className={styles.detailContext}>Research record</p>
            <h1 id="research-detail-title">{output.title}</h1>
          </div>
          <div>
            <p className={styles.detailStatus} data-status={output.status}>
              {researchStatusLabels[output.status]}
            </p>
          </div>
        </header>

        <div className={styles.detailGrid}>
          <div>
            <p className={styles.detailSummary}>{output.summary}</p>
            <dl className={styles.detailFacts}>
              <div>
                <dt>Authors</dt>
                <dd>{output.authors.join(", ")}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{output.year}</dd>
              </div>
              <div>
                <dt>Output type</dt>
                <dd>{output.outputType}</dd>
              </div>
              <div>
                <dt>Publication status</dt>
                <dd>{researchStatusLabels[output.status]}</dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>{researchVenueLabel(output)}</dd>
              </div>
            </dl>
          </div>

          <section className={styles.evidence} aria-labelledby="evidence-links-title">
            <h2 id="evidence-links-title">Evidence Links</h2>
            <p>Public sources supporting this record and its stated status.</p>
            <ul>
              {output.evidence.map((evidence) => (
                <li key={evidence.url}>
                  <a
                    aria-label={`${evidence.label} (opens in a new tab)`}
                    href={evidence.url}
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    <span>{evidence.label}</span>
                    <span className={styles.linkNote}>Opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>

      <ResearchProfiles />

      <nav className={styles.related} aria-labelledby="related-research-title">
        <h2 id="related-research-title">Other research records</h2>
        <ul>
          {relatedOutputs.map((related) => (
            <li key={related.slug}>
              <Link href={`/research/${related.slug}`}>
                <span>{related.title}</span>
                <span className={styles.linkNote}>
                  {researchStatusLabels[related.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
