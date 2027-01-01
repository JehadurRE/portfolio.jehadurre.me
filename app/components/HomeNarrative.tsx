import Link from "next/link";
import { contentRepository, type Credential } from "@/content";
import { resolveCapabilityDomains } from "@/content/capabilities";
import {
  formatPortfolioDate,
  journeyKindLabels,
  journeyKindOrder,
  sortJourneyEntries,
} from "@/lib/journey";
import { resolveContactProviderConfig } from "@/lib/contact-provider";
import { siteUrl } from "@/lib/site-url";
import { sortWritingEntries, writingStatusLabels } from "@/lib/writing";
import { ContactProviderPanel } from "./contact/ContactProviderPanel";
import { SelectedWorkSection } from "./SelectedWork";
import { SignatureExperienceLoader } from "./signature/SignatureExperienceLoader";
import styles from "./HomeNarrative.module.css";

const sectionOrder = [
  "introduction",
  "selected-work",
  "capabilities",
  "research",
  "journey",
  "writing",
  "contact",
] as const;

const capabilityDomains = resolveCapabilityDomains(contentRepository);

const capabilityEvidenceLabels = {
  project: "Project",
  research: "Research",
  credential: "Credential",
  writing: "Writing",
} as const;

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  const isExternal = href.startsWith("https://");

  return (
    <a href={href} rel={isExternal ? "noreferrer" : undefined}>
      {children}
      {isExternal ? <span className={styles.externalNote}> (external)</span> : null}
    </a>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className={styles.sectionHeading}>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

export function IntroductionSection() {
  const profile = contentRepository.profileFacts[0];

  return (
    <section
      className={`${styles.hero} page-container`}
      id="introduction"
      data-narrative-section={sectionOrder[0]}
      aria-labelledby="introduction-title"
    >
      <div className={styles.heroCopy}>
        <p className={styles.identityLine}>Jehadur Rahman Emran</p>
        <h1 id="introduction-title">Software for language, tools, and useful systems.</h1>
        <p className={styles.heroSummary}>{profile.headline}</p>
        <p className={styles.availability}>
          <span className={styles.availabilityMarker} aria-hidden="true" />
          <strong>{profile.availability}</strong>
        </p>
        <nav className={styles.primaryActions} aria-label="Primary actions">
          <a className={styles.primaryAction} href="#selected-work">
            View selected work
          </a>
          <a className={styles.secondaryAction} href={siteUrl(profile.resumePath)}>
            Download résumé
          </a>
          <a className={styles.textAction} href="#contact">
            Start a conversation
          </a>
        </nav>
      </div>

      <div className={styles.signatureRendering}>
        <SignatureExperienceLoader quality="medium" reducedMotion={false} />
      </div>
    </section>
  );
}

export function CapabilitiesSection() {
  return (
    <section
      className={styles.section}
      id="capabilities"
      data-narrative-section={sectionOrder[2]}
      aria-labelledby="capabilities-title"
    >
      <div className="page-container">
        <SectionHeading
          title="Capabilities, traced to evidence"
          description="Each domain points to the public projects, research, and writing that demonstrate it. No proficiency ratings or unsupported durations are used."
        />
        <div className={styles.capabilityMatrix}>
          {capabilityDomains.map((capability) => {
            const titleId = `capability-${capability.slug}`;

            return (
              <article
                className={styles.capabilityRow}
                aria-labelledby={titleId}
                key={capability.slug}
              >
                <div className={styles.capabilitySummary}>
                  <h3 id={titleId}>{capability.title}</h3>
                  <p>{capability.description}</p>
                </div>
                <ul
                  className={styles.capabilityEvidence}
                  aria-label={`Evidence for ${capability.title}`}
                >
                  {capability.evidence.map((evidence) => (
                    <li data-evidence-kind={evidence.kind} key={`${evidence.kind}-${evidence.slug}`}>
                      <span>{capabilityEvidenceLabels[evidence.kind]}</span>
                      <ExternalLink href={evidence.href}>{evidence.title}</ExternalLink>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ResearchSection() {
  return (
    <section
      className={`${styles.section} ${styles.researchSection}`}
      id="research"
      data-narrative-section={sectionOrder[3]}
      aria-labelledby="research-title"
    >
      <div className="page-container">
        <SectionHeading
          title="Research"
          description="Published, ongoing, and in-preparation work is labelled by its verified status."
        />
        <div className={styles.researchList}>
          {contentRepository.researchOutputs.map((output) => (
            <article className={styles.researchItem} key={output.slug}>
              <p className={styles.recordMeta}>
                <span>{output.status.replaceAll("-", " ")}</span>
                <span>{output.year}</span>
              </p>
              <h3>{output.title}</h3>
              <p>{output.summary}</p>
              <p className={styles.researchByline}>{output.authors.join(", ")}</p>
              <div className={styles.inlineLinks}>
                {output.evidence.map((evidence) => (
                  <ExternalLink href={evidence.url} key={evidence.url}>
                    {evidence.label}
                  </ExternalLink>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function JourneySection() {
  const journey = sortJourneyEntries(contentRepository.journeyEntries);
  const countsByKind = new Map(
    journeyKindOrder.map((kind) => [
      kind,
      journey.filter((entry) => entry.kind === kind).length,
    ]),
  );

  return (
    <section
      className={styles.section}
      id="journey"
      data-narrative-section={sectionOrder[4]}
      aria-labelledby="journey-title"
    >
      <div className="page-container">
        <SectionHeading
          title="Professional journey"
          description="Publicly dated experience, education, certifications, achievements, and open-source milestones, ordered newest first. Categories without a verified dated record remain explicit."
        />

        <ul className={styles.journeyCoverage} aria-label="Journey record coverage">
          {journeyKindOrder.map((kind) => {
            const count = countsByKind.get(kind) ?? 0;

            return (
              <li data-empty={count === 0} key={kind}>
                <span>{journeyKindLabels[kind]}</span>
                <strong>
                  {count > 0
                    ? `${count} dated ${count === 1 ? "record" : "records"}`
                    : "No verified dated record listed"}
                </strong>
              </li>
            );
          })}
        </ul>

        {journey.length > 0 ? (
          <ol className={styles.timeline} aria-label="Chronological journey">
            {journey.map((entry) => (
              <li key={entry.slug}>
                <p className={styles.journeyDate}>
                  <time dateTime={entry.startDate}>
                    {formatPortfolioDate(entry.startDate)}
                  </time>
                  {entry.endDate ? (
                    <>
                      <span aria-hidden="true"> to </span>
                      <time dateTime={entry.endDate}>
                        {formatPortfolioDate(entry.endDate)}
                      </time>
                    </>
                  ) : null}
                </p>
                <div>
                  <p className={styles.recordMeta}>
                    <span>{journeyKindLabels[entry.kind]}</span>
                    {entry.organization ? <span>{entry.organization}</span> : null}
                  </p>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                  {entry.evidence?.map((evidence) => (
                    <ExternalLink href={evidence.url} key={evidence.url}>
                      {evidence.label}
                    </ExternalLink>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className={styles.journeyEmpty}>
            <h3>No verified dated journey records are listed yet</h3>
            <p>
              Professional events will appear here only after a public date and source can be
              verified.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export function CredentialCatalog({
  credentials,
}: {
  credentials: readonly Credential[];
}) {
  return (
    <aside
      className={styles.credentials}
      id="credentials"
      aria-labelledby="credentials-title"
    >
      <div className={styles.continuityMark} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <h2 id="credentials-title">Credentials</h2>
      {credentials.length > 0 ? (
        <ul>
          {credentials.map((credential) => (
            <li key={credential.slug}>
              <h3>{credential.title}</h3>
              <dl className={styles.credentialFacts}>
                <div>
                  <dt>Issuer</dt>
                  <dd>{credential.issuer}</dd>
                </div>
                <div>
                  <dt>{credential.dateLabel ?? "Issued"}</dt>
                  <dd>
                    <time dateTime={credential.issueDate}>
                      {formatPortfolioDate(credential.issueDate)}
                    </time>
                  </dd>
                </div>
                {credential.credentialId ? (
                  <div>
                    <dt>Credential identifier</dt>
                    <dd>{credential.credentialId}</dd>
                  </div>
                ) : null}
              </dl>
              {credential.verification ? (
                <ExternalLink href={credential.verification.url}>
                  {credential.verification.label}
                </ExternalLink>
              ) : (
                <p className={styles.verificationUnavailable}>
                  Public verification link unavailable
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No verified public credentials are listed. A credential will appear only after
          its issuer, issue date, and public verification details can be confirmed.
        </p>
      )}
    </aside>
  );
}

export function WritingAndCredentialsSection() {
  const credentials = contentRepository.credentials;
  const writingEntries = sortWritingEntries(contentRepository.writing);

  return (
    <section
      className={`${styles.section} ${styles.writingSection}`}
      id="writing"
      data-narrative-section={sectionOrder[5]}
      aria-labelledby="writing-title"
    >
      <div className={`${styles.writingGrid} page-container`}>
        <div>
          <SectionHeading
            title="Writing"
            description="Verified summaries of implementation notes from the software, language, and infrastructure work. Complete bodies remain at their original sources."
          />
          {writingEntries.length > 0 ? (
            <div className={styles.writingList}>
              {writingEntries.map((entry) => (
                <article key={entry.slug}>
                  <p className={styles.recordMeta}>
                    <span>{writingStatusLabels[entry.status]}</span>
                    {entry.status === "published" ? (
                      <time dateTime={entry.publicationDate}>
                        {formatPortfolioDate(entry.publicationDate)}
                      </time>
                    ) : null}
                  </p>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                  <Link href={`/writing/${entry.slug}`}>Read writing record</Link>
                </article>
              ))}
              <Link className={styles.indexLink} href="/writing">
                View the complete writing index
              </Link>
            </div>
          ) : (
            <div className={styles.writingEmpty}>
              <h3>No verified writing is listed yet</h3>
              <p>
                Writing will appear after its publication details and source link are
                verified.
              </p>
            </div>
          )}
        </div>

        <CredentialCatalog credentials={credentials} />
      </div>
    </section>
  );
}

export function ContactSection() {
  const profile = contentRepository.profileFacts[0];
  const contactProviderConfig = resolveContactProviderConfig({
    provider: process.env.CONTACT_PROVIDER,
    publicEndpoint: process.env.CONTACT_PROVIDER_PUBLIC_ENDPOINT,
  });
  const email = contentRepository.socialLinks.find(({ platform }) => platform === "email");
  const externalProfiles = ["github", "linkedin", "google-scholar", "researchgate"].flatMap(
    (platform) => {
      const link = contentRepository.socialLinks.find((candidate) => candidate.platform === platform);
      return link ? [link] : [];
    },
  );

  return (
    <section
      className={`${styles.section} ${styles.contactSection}`}
      data-narrative-section={sectionOrder[6]}
      aria-labelledby="contact-title"
    >
      <div className={`${styles.contactGrid} page-container`}>
        <div className={styles.contactIntroduction}>
          <p className={styles.contactPrompt}>Contact</p>
          <h2 id="contact-title">{profile.contactStatement}</h2>
          <p className={styles.contactAvailability}>{profile.availability}</p>
          {email ? (
            <a className={styles.contactEmail} href={email.url}>
              <span>{profile.email}</span>
              <span className={styles.actionNote}>Opens your email app</span>
            </a>
          ) : null}
        </div>

        <div className={styles.contactDetails}>
          <ContactProviderPanel
            config={contactProviderConfig}
            email={profile.email}
          />

          <dl className={styles.contactFacts}>
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Remote availability</dt>
              <dd>{profile.remoteAvailability}</dd>
            </div>
            <div>
              <dt>Opportunity status</dt>
              <dd>{profile.opportunityStatus}</dd>
            </div>
          </dl>

          <nav aria-label="Direct contact and profile links">
            <ul className={styles.contactLinks}>
              {externalProfiles.map((link) => (
                <li key={link.slug}>
                  <a href={link.url} rel="noreferrer noopener" target="_blank">
                    <span>{link.label}</span>
                    <span className={styles.actionNote}>Opens in a new tab</span>
                  </a>
                </li>
              ))}
              <li>
                <a download href={siteUrl(profile.resumePath)}>
                  <span>Résumé</span>
                  <span className={styles.actionNote}>PDF download</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}

export default function HomeNarrative() {
  return (
    <>
      <IntroductionSection />
      <SelectedWorkSection />
      <CapabilitiesSection />
      <ResearchSection />
      <JourneySection />
      <WritingAndCredentialsSection />
      <ContactSection />
    </>
  );
}
