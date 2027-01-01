import Link from "next/link";
import { contentRepository, type EvidenceLink } from "@/content";
import { siteUrl } from "@/lib/site-url";
import { CaseStudyPreviewButton } from "./CaseStudyPreviewButton";
import { EngagementLink } from "./EngagementLink";
import { GithubActivityShowcase } from "./GithubActivityShowcase";
import { ArrowUpRightIcon } from "./Icons";
import { InteractiveCard } from "./InteractiveCard";
import styles from "./SelectedWork.module.css";

const previewLayouts = ["lead", "offset", "matrix", "dossier"] as const;

const maturityLabels = {
  active: "Active",
  stable: "Stable",
  experimental: "Experimental",
  "work-in-progress": "Work in progress",
  archived: "Archived",
} as const;

function sentenceCase(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/^./u, (character) => character.toUpperCase());
}

function EvidenceAnchor({
  evidence,
  projectSlug,
}: {
  evidence: EvidenceLink;
  projectSlug: string;
}) {
  const content = (
    <>
      <span>{evidence.label}</span>
      <span className="sr-only"> (external)</span>
      <ArrowUpRightIcon className={styles.externalIcon} size={13} />
    </>
  );

  if (evidence.kind === "repository") {
    return (
      <EngagementLink
        event="open_repository"
        eventMetadata={{ projectSlug }}
        href={evidence.url}
        rel="noreferrer noopener"
        target="_blank"
      >
        {content}
      </EngagementLink>
    );
  }

  return (
    <a href={evidence.url} rel="noreferrer noopener" target="_blank">
      {content}
    </a>
  );
}

export function SelectedWorkSection() {
  const projectBySlug = new Map(
    contentRepository.authoredProjects.map((project) => [project.slug, project]),
  );
  const featuredCaseStudies = contentRepository.caseStudies.flatMap(
    (caseStudy) => {
      const project = projectBySlug.get(caseStudy.projectSlug);
      return project?.featured ? [{ caseStudy, project }] : [];
    },
  );
  const moreAuthoredCount = contentRepository.authoredProjects.length;

  return (
    <section
      className={`${styles.section} ${styles.workSection}`}
      id="selected-work"
      data-narrative-section="selected-work"
      aria-labelledby="selected-work-title"
    >
      <div className="page-container">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="selected-work-title">Selected work</h2>
            <p className={styles.headingLead}>
              Four flagship Case Studies grounded in public implementation
              evidence, backed by {moreAuthoredCount} authored projects across Bangla
              tooling, native Rattle compilers, Flutter packages, and AI infrastructure.
            </p>
          </div>
          <Link className={styles.catalogCta} href="/work">
            Browse all {moreAuthoredCount} authored projects
          </Link>
        </div>

        <div className={styles.workList}>
          {featuredCaseStudies.map(({ caseStudy, project }, index) => {
            const keyDecision = caseStudy.decisions[0];
            const layout = previewLayouts[index] ?? "lead";
            const visualMedia = caseStudy.media.filter(
              (item): item is Extract<typeof item, { kind: "screenshot" | "diagram" }> =>
                item.kind === "screenshot" || item.kind === "diagram",
            );
            const visualPreview = visualMedia[0];
            const previewModalData = {
              title: project.title,
              categoryLabel: project.category.map(sentenceCase).join(" / "),
              badgeLabel: `Maturity: ${maturityLabels[project.maturity]}`,
              subtitle: `${sentenceCase(project.repositoryType)} repository`,
              summary: project.summary,
              highlights: [
                `Problem: ${caseStudy.problem}`,
                `Key decision — ${keyDecision.title}: ${keyDecision.rationale}`,
                ...caseStudy.outcomes.slice(0, 2).map((item) => item.statement),
              ],
              facts: [
                { label: "Role", value: caseStudy.role },
                {
                  label: "Repository",
                  value: `${sentenceCase(project.repositoryType)} · ${maturityLabels[project.maturity]}`,
                },
              ],
              skills: project.technologies,
              media: visualMedia.map((mediaItem) => ({
                src: mediaItem.src,
                alt: mediaItem.alt,
                caption: mediaItem.caption,
              })),
              links: caseStudy.evidence,
              internalLink: {
                label: "Open full Case Study",
                href: `/work/${project.slug}`,
              },
            };

            return (
              <InteractiveCard
                as="article"
                className={`${styles.workItem} ${styles[layout]}`}
                id={`project-${project.slug}`}
                key={project.slug}
                maxTilt={2.4}
              >
                <div className={styles.projectIntro}>
                  <div className={styles.recordMeta}>
                    <span>Authored work</span>
                    <span>{sentenceCase(project.repositoryType)} repository</span>
                    <span
                      className={styles.maturity}
                      data-maturity={project.maturity}
                    >
                      Maturity: {maturityLabels[project.maturity]}
                    </span>
                  </div>
                  <p className={styles.projectDomain}>
                    {project.category.map(sentenceCase).join(" / ")}
                  </p>
                  <h3>{project.title}</h3>
                  <p className={styles.projectSummary}>{project.summary}</p>

                  {visualPreview &&
                  (visualPreview.kind === "screenshot" ||
                    visualPreview.kind === "diagram") ? (
                    <figure className={styles.previewFigure}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={visualPreview.alt}
                        decoding="async"
                        height={visualPreview.height}
                        loading="lazy"
                        src={siteUrl(visualPreview.src)}
                        width={visualPreview.width}
                      />
                    </figure>
                  ) : null}

                  <div className={styles.introActions}>
                    <Link
                      className={styles.detailLink}
                      href={`/work/${project.slug}`}
                    >
                      Read the verified Case Study
                    </Link>
                    <CaseStudyPreviewButton data={previewModalData} />
                  </div>
                </div>

                <div className={styles.previewDetails}>
                  <section className={styles.problem}>
                    <h4>Problem</h4>
                    <p>{caseStudy.problem}</p>
                  </section>

                  <section className={styles.role}>
                    <h4>Role</h4>
                    <p>{caseStudy.role}</p>
                  </section>

                  <section className={styles.decision}>
                    <h4>Key decision</h4>
                    <p>
                      <strong>{keyDecision.title}.</strong>{" "}
                      {keyDecision.rationale}
                    </p>
                  </section>

                  <section className={styles.technology}>
                    <h4>Technology</h4>
                    <ul aria-label={`${project.title} technologies`}>
                      {project.technologies.map((technology) => (
                        <li key={technology}>{technology}</li>
                      ))}
                    </ul>
                  </section>

                  <section className={styles.evidence}>
                    <h4>Evidence links</h4>
                    <ul>
                      {caseStudy.evidence.map((evidence) => (
                        <li key={evidence.url}>
                          <EvidenceAnchor
                            evidence={evidence}
                            projectSlug={project.slug}
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </InteractiveCard>
            );
          })}
        </div>

        <GithubActivityShowcase />

        <aside
          className={styles.catalogBoundary}
          aria-labelledby="catalog-boundary-title"
        >
          <div>
            <p className={styles.boundaryLabel}>Catalog boundary</p>
            <h3 id="catalog-boundary-title">
              Authored work and community contributions stay separate.
            </h3>
            <p>
              Public forks and experiments are listed as contributions, not
              presented as original Case Studies.
            </p>
          </div>
          <ul>
            {contentRepository.contributions.map((contribution) => (
              <li key={contribution.slug}>
                <strong>{contribution.title}</strong>
                <span>
                  Contribution · {sentenceCase(contribution.repositoryType)} ·{" "}
                  {maturityLabels[contribution.maturity]}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
