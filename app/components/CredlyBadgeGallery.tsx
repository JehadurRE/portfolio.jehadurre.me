"use client";

import { useMemo, useState } from "react";
import type { Credential } from "@/content";
import { formatPortfolioDate } from "@/lib/journey";
import styles from "./CredlyBadgeGallery.module.css";

type CredentialFilter = "all" | "credly" | "cloud" | "ai" | "technical" | "professional";

const filterOptions: readonly { id: CredentialFilter; label: string }[] = [
  { id: "all", label: "All credentials" },
  { id: "credly", label: "Credly badges" },
  { id: "cloud", label: "Cloud & DevOps" },
  { id: "ai", label: "AI & Agents" },
  { id: "technical", label: "Full-Stack & Dev" },
  { id: "professional", label: "Security & National Exam" },
];

export function CredlyBadgeGallery({
  credentials,
}: {
  credentials: readonly Credential[];
}) {
  const [activeFilter, setActiveFilter] = useState<CredentialFilter>("all");
  const [showAllCredentials, setShowAllCredentials] = useState(false);

  const credlyBadges = useMemo(
    () => credentials.filter((item) => item.source === "credly" && item.imageUrl),
    [credentials],
  );

  const filteredCredentials = useMemo(() => {
    if (activeFilter === "all") return credentials;
    if (activeFilter === "credly") {
      return credentials.filter((item) => item.source === "credly");
    }
    if (activeFilter === "professional") {
      return credentials.filter(
        (item) => item.category === "professional" || item.source === "national-exam",
      );
    }
    return credentials.filter((item) => item.category === activeFilter);
  }, [activeFilter, credentials]);

  const visibleCredentials =
    showAllCredentials || activeFilter !== "all" || credentials.length <= 12
      ? filteredCredentials
      : filteredCredentials.slice(0, 12);

  return (
    <aside
      className={styles.wrapper}
      id="credentials"
      aria-labelledby="credentials-title"
    >
      <div className={styles.header}>
        <div>
          <h2 id="credentials-title">Credentials</h2>
          <p className={styles.subtitle}>
            Verified digital badges from Credly alongside Coursera, LinkedIn Learning,
            GeeksforGeeks, and the national ITEE Fundamental IT Engineer Examination.
          </p>
        </div>
        {credlyBadges.length > 0 ? (
          <a
            className={styles.credlyLink}
            href="https://www.credly.com/users/jehadurre"
            rel="noreferrer noopener"
            target="_blank"
          >
            View Credly profile ({credlyBadges.length} badges, external)
          </a>
        ) : null}
      </div>

      {credentials.length === 0 ? (
        <p className={styles.emptyMessage}>
          No verified public credentials are listed. A credential will appear only after
          its issuer, issue date, and public verification details can be confirmed.
        </p>
      ) : (
        <>
          {credlyBadges.length > 0 ? (
            <div className={styles.badgeWallSection}>
              <h3 className={styles.subHeading}>
                Verified Credly Digital Badges ({credlyBadges.length})
              </h3>
              <ul className={styles.badgeGrid} aria-label="Credly digital badges">
                {credlyBadges.map((badge) => (
                  <li className={styles.badgeCard} key={badge.slug}>
                    <div className={styles.badgeArtwork}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={`${badge.title} badge issued by ${badge.issuer}`}
                        decoding="async"
                        height={88}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        src={badge.imageUrl}
                        width={88}
                      />
                    </div>
                    <div className={styles.badgeBody}>
                      <span className={styles.badgeIssuer}>{badge.issuer}</span>
                      <h4>{badge.title}</h4>
                      <time className={styles.badgeDate} dateTime={badge.issueDate}>
                        {formatPortfolioDate(badge.issueDate)}
                      </time>
                      {badge.skills && badge.skills.length > 0 ? (
                        <div className={styles.skillChips}>
                          {badge.skills.slice(0, 3).map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      ) : null}
                      {badge.verification ? (
                        <a
                          className={styles.verifyLink}
                          href={badge.verification.url}
                          rel="noreferrer noopener"
                          target="_blank"
                        >
                          {badge.verification.label}
                          <span className={styles.externalNote}> (external)</span>
                        </a>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={styles.directorySection}>
            <div className={styles.directoryHeader}>
              <h3 className={styles.subHeading}>
                Complete Licenses & Certifications ({filteredCredentials.length})
              </h3>
              <div
                aria-label="Filter credentials by category"
                className={styles.filterBar}
                role="group"
              >
                {filterOptions.map((option) => (
                  <button
                    aria-pressed={activeFilter === option.id}
                    className={styles.filterButton}
                    data-active={activeFilter === option.id}
                    key={option.id}
                    onClick={() => setActiveFilter(option.id)}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <ul className={styles.credentialList}>
              {visibleCredentials.map((credential) => (
                <li className={styles.credentialCard} key={credential.slug}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardTop}>
                      <span className={styles.issuerPill}>{credential.issuer}</span>
                      {credential.grade ? (
                        <span className={styles.gradeBadge}>
                          Grade {credential.grade}
                        </span>
                      ) : null}
                    </div>
                    <h3>{credential.title}</h3>
                    {credential.description ? (
                      <p className={styles.cardDesc}>{credential.description}</p>
                    ) : null}
                  </div>
                  <div className={styles.cardFooter}>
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
                      <a
                        className={styles.verifyLink}
                        href={credential.verification.url}
                        rel="noreferrer noopener"
                        target="_blank"
                      >
                        {credential.verification.label}
                        <span className={styles.externalNote}> (external)</span>
                      </a>
                    ) : (
                      <p className={styles.verificationUnavailable}>
                        Public verification link unavailable
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {activeFilter === "all" && filteredCredentials.length > 12 ? (
              <div className={styles.expandRow}>
                <button
                  className={styles.expandButton}
                  onClick={() => setShowAllCredentials((current) => !current)}
                  type="button"
                >
                  {showAllCredentials
                    ? "Show fewer credentials"
                    : `Show all ${filteredCredentials.length} verified credentials`}
                </button>
              </div>
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
}
