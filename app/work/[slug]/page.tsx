import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyMedia } from "@/app/components/case-study/CaseStudyMedia";
import type { EvidenceLink } from "@/content";
import { serializeJsonLd } from "@/lib/research";
import { canonicalUrl, projectJsonLd, socialMetadata } from "@/lib/seo";
import {
  formatWorkLabel,
  getRelatedWork,
  getWorkEntries,
  getWorkEntry,
  maturityLabels,
} from "@/lib/work-routes";
import styles from "../Work.module.css";

type WorkDetailProps = {
  params: Promise<{ slug: string }>;
};

function uniqueEvidence(evidence: readonly EvidenceLink[]): EvidenceLink[] {
  return [...new Map(evidence.map((link) => [link.url, link])).values()];
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkEntries().map(({ project }) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: WorkDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getWorkEntry(slug);
  if (!entry) notFound();

  const { project } = entry;
  const title = `${project.title} | ${entry.caseStudy ? "Case Study" : "Project"} | Jehadur Rahman Emran`;
  const canonical = canonicalUrl(`/work/${project.slug}`);

  return {
    title,
    description: project.summary,
    alternates: { canonical },
    ...socialMetadata({
      title,
      description: project.summary,
      type: entry.caseStudy ? "article" : "website",
      url: canonical,
    }),
  };
}

function EvidenceSection({
  evidence,
  title,
}: {
  evidence: readonly EvidenceLink[];
  title: string;
}) {
  return (
    <section className={styles.evidenceSection} aria-labelledby="evidence-title">
      <p className={styles.sectionIntro}>Public sources</p>
      <h2 id="evidence-title">{title}</h2>
      <p>
        These links support the scope, status, implementation, or availability
        described on this page.
      </p>
      <ul className={styles.evidenceList}>
        {evidence.map((link) => (
          <li key={link.url}>
            <a href={link.url} rel="noreferrer">
              <span>{link.label}</span>
              <span className={styles.externalNote}>
                {formatWorkLabel(link.kind)}, external
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function WorkDetailPage({ params }: WorkDetailProps) {
  const { slug } = await params;
  const entry = getWorkEntry(slug);
  if (!entry) notFound();

  const { caseStudy, project } = entry;
  const evidence = uniqueEvidence([
    ...project.evidence,
    ...(caseStudy?.evidence ?? []),
    ...(caseStudy?.media.map((item) => item.evidence) ?? []),
  ]);
  const related = getRelatedWork(project.slug);

  return (
    <article className={`${styles.detailPage} page-container`}>
      <script
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(projectJsonLd(entry)),
        }}
        type="application/ld+json"
      />
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/work">Work</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{project.title}</span>
      </nav>

      <header className={styles.detailHeader}>
        <div>
          <p className={styles.routeNote}>
            {caseStudy ? "Verified Case Study" : "Concise Project entry"}
          </p>
          <h1 data-route-focus tabIndex={-1}>{project.title}</h1>
          <p className={styles.detailSummary}>{project.summary}</p>
        </div>

        <dl className={styles.detailMeta}>
          <div>
            <dt>Authorship</dt>
            <dd>{formatWorkLabel(project.authorship)}</dd>
          </div>
          <div>
            <dt>Repository type</dt>
            <dd>{formatWorkLabel(project.repositoryType)}</dd>
          </div>
          <div>
            <dt>Maturity</dt>
            <dd>{maturityLabels[project.maturity]}</dd>
          </div>
          <div>
            <dt>Technology</dt>
            <dd>
              <ul
                aria-label={`${project.title} technologies`}
                className={styles.technologyList}
              >
                {project.technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </header>

      <div className={styles.detailBody}>
        <div className={styles.narrative}>
          {caseStudy ? (
            <>
              <section className={styles.narrativeSection} aria-labelledby="context-title">
                <h2 id="context-title">Context</h2>
                <div className={styles.narrativeContent}>
                  <p>{caseStudy.context}</p>
                </div>
              </section>

              <section className={styles.narrativeSection} aria-labelledby="problem-title">
                <h2 id="problem-title">Problem</h2>
                <div className={styles.narrativeContent}>
                  <p>{caseStudy.problem}</p>
                </div>
              </section>

              <section className={styles.narrativeSection} aria-labelledby="role-title">
                <h2 id="role-title">Role</h2>
                <div className={styles.narrativeContent}>
                  <p>{caseStudy.role}</p>
                </div>
              </section>

              <section className={styles.narrativeSection} aria-labelledby="constraints-title">
                <h2 id="constraints-title">Constraints</h2>
                <div className={styles.narrativeContent}>
                  <ul className={styles.plainList}>
                    {caseStudy.constraints.map((constraint) => (
                      <li key={constraint}>{constraint}</li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className={styles.narrativeSection} aria-labelledby="decisions-title">
                <h2 id="decisions-title">Major decisions</h2>
                <div className={styles.narrativeContent}>
                  <ol className={styles.decisionList}>
                    {caseStudy.decisions.map((decision) => (
                      <li key={decision.title}>
                        <h3>{decision.title}</h3>
                        <p>{decision.rationale}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>

              <section className={styles.narrativeSection} aria-labelledby="implementation-title">
                <h2 id="implementation-title">Implementation</h2>
                <div className={styles.narrativeContent}>
                  <ul className={styles.plainList}>
                    {caseStudy.implementation.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </div>
              </section>

              <CaseStudyMedia
                media={caseStudy.media}
                projectTitle={project.title}
              />

              <section className={styles.narrativeSection} aria-labelledby="outcomes-title">
                <h2 id="outcomes-title">Verified outcomes</h2>
                <div className={styles.narrativeContent}>
                  <ul className={styles.outcomeList}>
                    {caseStudy.outcomes.map((outcome) => (
                      <li key={outcome.statement}>
                        <p>{outcome.statement}</p>
                        <a href={outcome.evidence.url} rel="noreferrer">
                          {outcome.evidence.label} (external)
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </>
          ) : (
            <section className={styles.conciseNotice} aria-labelledby="concise-title">
              <p className={styles.sectionIntro}>Evidence boundary</p>
              <h2 id="concise-title">Why this page is concise</h2>
              <p>
                The verified public material supports this Project summary,
                technology, maturity, authorship, and the sources listed here.
                It does not yet support a complete narrative about constraints,
                decisions, implementation, and outcomes, so those details are
                not inferred.
              </p>
            </section>
          )}
        </div>

        <aside className={styles.evidenceRail} aria-label={`${project.title} evidence`}>
          <EvidenceSection
            evidence={evidence}
            title={caseStudy ? "Case Study evidence" : "Project evidence"}
          />
        </aside>
      </div>

      <nav className={styles.related} aria-labelledby="related-work-title">
        <p className={styles.sectionIntro}>Continue exploring</p>
        <h2 id="related-work-title">Related work</h2>
        <ul className={styles.relatedList}>
          {related.map(({ caseStudy: relatedCaseStudy, project: relatedProject }) => (
            <li key={relatedProject.slug}>
              <Link className={styles.relatedLink} href={`/work/${relatedProject.slug}`}>
                {relatedProject.title}
              </Link>
              <p>
                {relatedCaseStudy ? "Verified Case Study" : "Project entry"} ·{" "}
                {maturityLabels[relatedProject.maturity]}
              </p>
            </li>
          ))}
        </ul>
        <Link className={styles.backLink} href="/work">
          Back to all work
        </Link>
      </nav>
    </article>
  );
}
