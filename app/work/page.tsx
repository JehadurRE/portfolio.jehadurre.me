import type { Metadata } from "next";
import { ProjectCatalog } from "@/app/components/project-catalog/ProjectCatalog";
import { contentRepository } from "@/content";
import { canonicalUrl, socialMetadata } from "@/lib/seo";
import { getWorkEntries } from "@/lib/work-routes";
import styles from "./Work.module.css";

const entries = getWorkEntries();
const projects = entries.map(({ project }) => project);

const title = "Project Catalog | Jehadur Rahman Emran";
const description =
  "Browse Jehadur Rahman Emran's authored Bangla tools, developer infrastructure, full-stack products, cross-platform work, applied AI, and community contributions.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl("/work") },
  ...socialMetadata({
    title,
    description,
    type: "website",
    url: canonicalUrl("/work"),
  }),
};

export default function WorkPage() {
  return (
    <div className={styles.page}>
      <header className={`page-container ${styles.intro}`}>
        <div className={styles.introCopy}>
          <p className={styles.context}>Project catalog</p>
          <h1>Systems, language tools, and product work.</h1>
          <p className={styles.introDescription}>
            A curated local catalog of authored projects and clearly separated
            community contributions. Search and filters improve discovery,
            while every record and Evidence Link remains in the static page.
          </p>
        </div>

        <dl className={styles.catalogFacts}>
          <div>
            <dt>Authored</dt>
            <dd>{contentRepository.authoredProjects.length} projects</dd>
          </div>
          <div>
            <dt>Case Studies</dt>
            <dd>{contentRepository.caseStudies.length} verified narratives</dd>
          </div>
          <div>
            <dt>Contributions</dt>
            <dd>{contentRepository.contributions.length} separate records</dd>
          </div>
        </dl>
      </header>

      <section
        aria-labelledby="all-projects-title"
        className={`page-container ${styles.catalogSection}`}
      >
        <div className={styles.catalogHeading}>
          <h2 id="all-projects-title">All projects</h2>
          <p>
            Match across purpose, technology, topic, category, and record type.
            Discovery settings are reflected in the URL for sharing and return visits.
          </p>
        </div>
        <ProjectCatalog projects={projects} />
      </section>
    </div>
  );
}
