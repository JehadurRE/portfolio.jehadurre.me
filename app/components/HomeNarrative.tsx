import Link from "next/link";
import { contentRepository, type Credential } from "@/content";
import { resolveCapabilityDomains } from "@/content/capabilities";
import { researchAreas } from "@/content/collections/research-outputs";
import { formatPortfolioDate } from "@/lib/journey";
import { resolveContactProviderConfig } from "@/lib/contact-provider";
import { siteUrl } from "@/lib/site-url";
import { sortWritingEntries, writingStatusLabels } from "@/lib/writing";
import { ContactProviderPanel } from "./contact/ContactProviderPanel";
import { CredlyBadgeGallery } from "./CredlyBadgeGallery";
import { ArrowDownIcon, ArrowUpRightIcon, DownloadIcon } from "./Icons";
import { JourneyTimeline } from "./JourneyTimeline";
import { ScrollDepthObserver } from "./ScrollDepthObserver";
import { SectionRail } from "./SectionRail";
import { SelectedWorkSection } from "./SelectedWork";
import { SkillStackExplorer } from "./SkillStackExplorer";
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
    <a
      className={isExternal ? styles.externalAnchor : undefined}
      href={href}
      rel={isExternal ? "noreferrer noopener" : undefined}
      target={isExternal ? "_blank" : undefined}
    >
      <span>{children}</span>
      {isExternal ? (
        <>
          <span className="sr-only"> (external)</span>
          <ArrowUpRightIcon className={styles.externalIcon} size={13} />
        </>
      ) : null}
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
      className={`${styles.heroSection} page-container`}
      id="introduction"
      data-narrative-section={sectionOrder[0]}
      aria-labelledby="introduction-title"
    >
      <div className={styles.hero}>
        <div className={styles.heroCopy}>
          <div className={styles.identityHeader}>
            <span className={styles.identityLine}>{profile.name}</span>
            {profile.company ? (
              <span className={styles.affiliationPill}>
                {profile.company} · {profile.location}
              </span>
            ) : null}
          </div>

          <h1 id="introduction-title">Software for language, tools, and useful systems.</h1>
          <p className={styles.heroSummary}>{profile.headline}</p>

          <p className={styles.availability}>
            <span className={styles.availabilityMarker} aria-hidden="true" />
            <strong>{profile.availability}</strong>
          </p>

          <nav className={styles.primaryActions} aria-label="Primary actions">
            <a className={styles.primaryAction} href="#selected-work">
              <span>View selected work</span>
              <ArrowDownIcon className={styles.actionIcon} size={15} />
            </a>
            <a className={styles.secondaryAction} href={siteUrl(profile.resumePath)}>
              <DownloadIcon className={styles.actionIcon} size={15} />
              <span>Download résumé</span>
            </a>
            <a className={styles.textAction} href="#contact">
              Start a conversation
            </a>
          </nav>

          {profile.highlights && profile.highlights.length > 0 ? (
            <ul className={styles.highlightChips} aria-label="Verified profile highlights">
              {profile.highlights.slice(0, 4).map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className={styles.signatureRendering}>
          <SignatureExperienceLoader quality="high" reducedMotion={false} />
        </div>
      </div>

      {profile.about && profile.about.length > 0 ? (
        <div className={styles.aboutBento} aria-label="About and profile summary">
          <div className={styles.aboutBio}>
            <h2>Engineering craft grounded in research</h2>
            {profile.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className={styles.aboutMeta}>
            {profile.services && profile.services.length > 0 ? (
              <div className={styles.aboutCard}>
                <h3>What I build & advise on</h3>
                <ul>
                  {profile.services.map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {profile.languages && profile.languages.length > 0 ? (
              <div className={styles.aboutCard}>
                <h3>Languages & recognition</h3>
                <ul>
                  {profile.languages.map((lang) => (
                    <li key={lang.name}>
                      <strong>{lang.name}</strong> — {lang.proficiency}
                      {lang.detail ? ` (${lang.detail})` : ""}
                    </li>
                  ))}
                  <li>Ranked in the top 10% of users on Lovable</li>
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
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
          description="Each domain links directly to public projects, verified Credly credentials, research outputs, and published implementation notes."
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

        <SkillStackExplorer />
      </div>
    </section>
  );
}

export function ResearchSection() {
  const scholar = contentRepository.socialLinks.find(
    ({ platform }) => platform === "google-scholar",
  );
  const researchGate = contentRepository.socialLinks.find(
    ({ platform }) => platform === "researchgate",
  );

  return (
    <section
      className={`${styles.section} ${styles.researchSection}`}
      id="research"
      data-narrative-section={sectionOrder[3]}
      aria-labelledby="research-title"
    >
      <div className="page-container">
        <SectionHeading
          title="Research & publications"
          description="Peer-reviewed CRC Press publication and ongoing computer science research across edge systems, Bengali speech, text-to-image synthesis, and medical AI."
        />

        <div className={styles.researchAreas} aria-label="Research focus areas">
          {researchAreas.map((area) => (
            <div className={styles.researchAreaCard} key={area.slug}>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
            </div>
          ))}
        </div>

        <div className={styles.researchList}>
          {contentRepository.researchOutputs.map((output) => (
            <article
              className={styles.researchItem}
              data-status={output.status}
              key={output.slug}
            >
              <p className={styles.recordMeta}>
                <span className={styles.statusPill} data-status={output.status}>
                  {output.status.replaceAll("-", " ")}
                </span>
                <span>{output.outputType} · {output.year}</span>
              </p>
              <h3>
                <Link href={`/research/${output.slug}`}>{output.title}</Link>
              </h3>
              {output.venue ? (
                <p className={styles.researchVenue}>{output.venue}</p>
              ) : null}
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

        <div className={styles.researchActions}>
          <Link className={styles.secondaryAction} href="/research">
            Open full research catalog
          </Link>
          {scholar ? (
            <a
              className={`${styles.secondaryAction} ${styles.externalAnchor}`}
              href={scholar.url}
              rel="noreferrer noopener"
              target="_blank"
            >
              <span>Google Scholar</span>
              <span className="sr-only"> (external)</span>
              <ArrowUpRightIcon className={styles.externalIcon} size={14} />
            </a>
          ) : null}
          {researchGate ? (
            <a
              className={`${styles.secondaryAction} ${styles.externalAnchor}`}
              href={researchGate.url}
              rel="noreferrer noopener"
              target="_blank"
            >
              <span>ResearchGate</span>
              <span className="sr-only"> (external)</span>
              <ArrowUpRightIcon className={styles.externalIcon} size={14} />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function JourneySection() {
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
          description="Verified experience, education, leadership, volunteering, national honors, open-source releases, and credentials in chronological order. Select any category to filter."
        />
        <JourneyTimeline entries={contentRepository.journeyEntries} />
      </div>
    </section>
  );
}

export function CredentialCatalog({
  credentials,
}: {
  credentials: readonly Credential[];
}) {
  return <CredlyBadgeGallery credentials={credentials} />;
}

export function WritingAndCredentialsSection() {
  const credentials = contentRepository.credentials;
  const writingEntries = sortWritingEntries(contentRepository.writing);
  const localEssays = writingEntries.filter((entry) =>
    entry.status === "published" && Boolean(entry.localMarkdownFile),
  );
  const externalEssays = writingEntries
    .filter((entry) => !(entry.status === "published" && Boolean(entry.localMarkdownFile)))
    .slice(0, 6);
  const featuredWriting = [...externalEssays.slice(0, 5), ...localEssays];

  return (
    <section
      className={`${styles.section} ${styles.writingSection}`}
      id="writing"
      data-narrative-section={sectionOrder[5]}
      aria-labelledby="writing-title"
    >
      <div className={`${styles.writingStack} page-container`}>
        <div>
          <SectionHeading
            title="Writing & engineering notes"
            description={`${writingEntries.length} published articles across DEV Community and full on-site technical deep dives on Bangla Unicode, native Rattle compilers, Flutter, React, and AI agent infrastructure.`}
          />
          {featuredWriting.length > 0 ? (
            <>
              <div className={styles.writingCards}>
                {featuredWriting.map((entry) => (
                  <article className={styles.writingCard} key={entry.slug}>
                    <p className={styles.recordMeta}>
                      <span>
                        {entry.status === "published" && entry.sourceLabel
                          ? entry.sourceLabel
                          : writingStatusLabels[entry.status]}
                      </span>
                      {entry.status === "published" ? (
                        <time dateTime={entry.publicationDate}>
                          {formatPortfolioDate(entry.publicationDate)}
                        </time>
                      ) : null}
                    </p>
                    <h3>{entry.title}</h3>
                    <p>{entry.summary}</p>
                    <div className={styles.writingFooter}>
                      <Link href={`/writing/${entry.slug}`}>
                        {entry.status === "published" && entry.localMarkdownFile
                          ? "Read full article"
                          : "Read writing record"}
                      </Link>
                      {entry.readingTimeMinutes ? (
                        <span className={styles.readTime}>
                          {entry.readingTimeMinutes} min read
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
              <div className={styles.writingActions}>
                <Link className={styles.primaryAction} href="/writing">
                  View all {writingEntries.length} writing records
                </Link>
                <a className={styles.secondaryAction} href={siteUrl("/rss.xml")}>
                  RSS Feed
                </a>
              </div>
            </>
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

        <div className={styles.credentialsBand}>
          <CredentialCatalog credentials={credentials} />
        </div>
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
  const primaryProfileSlugs = [
    "github",
    "linkedin",
    "credly",
    "google-scholar",
    "researchgate",
    "dev-community",
    "x-twitter",
    "pub-dev",
  ];
  const externalProfiles = primaryProfileSlugs.flatMap((slug) => {
    const link = contentRepository.socialLinks.find((candidate) => candidate.slug === slug);
    return link ? [link] : [];
  });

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
        </div>

        <div className={styles.contactDetails}>
          <ContactProviderPanel
            config={contactProviderConfig}
            email={profile.email}
          />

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
      <ScrollDepthObserver />
      <IntroductionSection />
      <SelectedWorkSection />
      <CapabilitiesSection />
      <ResearchSection />
      <JourneySection />
      <WritingAndCredentialsSection />
      <ContactSection />
      <SectionRail />
    </>
  );
}
