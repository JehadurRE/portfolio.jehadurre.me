import Link from "next/link";
import { contentRepository, type EvidenceLink } from "@/content";
import { EngagementLink } from "./EngagementLink";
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
      {evidence.label}
      <span className={styles.externalNote}> (external)</span>
    </>
  );

  if (evidence.kind === "repository") {
    return (
      <EngagementLink
        event="open_repository"
        eventMetadata={{ projectSlug }}
        href={evidence.url}
        rel="noreferrer"
      >
        {content}
      </EngagementLink>
    );
  }

  return (
    <a href={evidence.url} rel="noreferrer">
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

  return (
    <section
      className={`${styles.section} ${styles.workSection}`}
      id="selected-work"
      data-narrative-section="selected-work"
      aria-labelledby="selected-work-title"
    >
      <div className="page-container">
        <div className={styles.sectionHeading}>
          <h2 id="selected-work-title">Selected work</h2>
          <p>
            Four authored Case Studies, each grounded in public implementation
            evidence and presented at its current level of maturity.
          </p>
        </div>

        <div className={styles.workList}>
          {featuredCaseStudies.map(({ caseStudy, project }, index) => {
            const keyDecision = caseStudy.decisions[0];
            const layout = previewLayouts[index] ?? "lead";

            return (
              <article
                className={`${styles.workItem} ${styles[layout]}`}
                id={`project-${project.slug}`}
                key={project.slug}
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
                  <Link
                    className={styles.detailLink}
                    href={`/work/${project.slug}`}
                  >
                    Read the verified Case Study
                  </Link>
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
              </article>
            );
          })}
        </div>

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
