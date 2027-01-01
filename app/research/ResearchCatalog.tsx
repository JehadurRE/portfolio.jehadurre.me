import Link from "next/link";
import { contentRepository, type ResearchOutput } from "@/content";
import { researchStatusLabels, researchVenueLabel } from "@/lib/research";
import styles from "./research.module.css";

const researchProfiles = contentRepository.socialLinks.filter(({ platform }) =>
  platform === "google-scholar" || platform === "researchgate",
);

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      aria-label={`${label} (opens in a new tab)`}
      href={href}
      rel="noreferrer noopener"
      target="_blank"
    >
      <span>{label}</span>
      <span className={styles.linkNote}>Opens in a new tab</span>
    </a>
  );
}

export function ResearchProfiles() {
  return (
    <aside className={styles.profiles} aria-labelledby="research-profiles-title">
      <div>
        <h2 id="research-profiles-title">Research profiles</h2>
        <p>
          Follow the profile records for citation context and updates outside this catalog.
        </p>
      </div>
      <ul>
        {researchProfiles.map((profile) => (
          <li key={profile.slug}>
            <ExternalLink href={profile.url} label={profile.label} />
          </li>
        ))}
      </ul>
    </aside>
  );
}

function ResearchRecord({ output }: { output: ResearchOutput }) {
  const titleId = `research-${output.slug}`;

  return (
    <li className={styles.record} data-status={output.status}>
      <article aria-labelledby={titleId}>
        <header className={styles.recordHeader}>
          <p className={styles.status}>{researchStatusLabels[output.status]}</p>
          <p className={styles.year}>{output.year}</p>
          <h2 id={titleId}>{output.title}</h2>
        </header>

        <div className={styles.recordBody}>
          <p className={styles.summary}>{output.summary}</p>
          <dl className={styles.facts}>
            <div>
              <dt>Authors</dt>
              <dd>{output.authors.join(", ")}</dd>
            </div>
            <div>
              <dt>Output type</dt>
              <dd>{output.outputType}</dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>{researchVenueLabel(output)}</dd>
            </div>
          </dl>

          <ul
            className={styles.recordEvidence}
            aria-label={`${output.title} Evidence Links`}
          >
            {output.evidence.map((evidence) => (
              <li key={evidence.url}>
                <ExternalLink href={evidence.url} label={evidence.label} />
              </li>
            ))}
          </ul>

          <div className={styles.recordActions}>
            <Link href={`/research/${output.slug}`}>
              Read research record
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}

export function ResearchCatalog() {
  return (
    <>
      <header className={styles.catalogHero}>
        <div className="page-container">
          <p className={styles.context}>Research catalog</p>
          <h1>Research with its status left intact.</h1>
          <p>
            Published, ongoing, and in-preparation work appears with verified authorship,
            dates, venues, and direct evidence. Missing publication details remain explicit.
          </p>
        </div>
      </header>

      <div className={`${styles.catalogMain} page-container`}>
        <div className={styles.catalogIntroduction}>
          <p>{contentRepository.researchOutputs.length} research records</p>
          <p>
            Status is textual as well as visual. A venue is named only when a public source
            verifies it.
          </p>
        </div>

        <ol className={styles.records} aria-label="Research outputs">
          {contentRepository.researchOutputs.map((output) => (
            <ResearchRecord key={output.slug} output={output} />
          ))}
        </ol>

        <ResearchProfiles />
      </div>
    </>
  );
}
