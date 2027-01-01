"use client";

import { useMemo, useState } from "react";
import type { Credential } from "@/content";
import { formatPortfolioDate } from "@/lib/journey";
import { siteUrl } from "@/lib/site-url";
import { ArrowUpRightIcon, EyeIcon } from "./Icons";
import { PreviewModal, type PreviewModalData } from "./PreviewModal";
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

function resolveBadgeSrc(src: string): string {
  return src.startsWith("/") ? siteUrl(src) : src;
}

function buildCredentialPreview(credential: Credential): PreviewModalData {
  const facts: { label: string; value: string }[] = [
    { label: "Issuer", value: credential.issuer },
    {
      label: credential.dateLabel ?? "Issued",
      value: formatPortfolioDate(credential.issueDate),
    },
  ];
  if (credential.credentialId) {
    facts.push({ label: "Credential ID", value: credential.credentialId });
  }
  if (credential.grade) {
    facts.push({ label: "Achieved Grade", value: credential.grade });
  }

  return {
    title: credential.title,
    categoryLabel:
      credential.source === "credly"
        ? "Credly Digital Badge"
        : credential.source === "national-exam"
          ? "National Examination"
          : "Verified Credential",
    badgeLabel: credential.badgeLabel,
    subtitle: credential.issuer,
    dateLabel: formatPortfolioDate(credential.issueDate),
    summary:
      credential.description ??
      `Verified credential issued by ${credential.issuer} on ${formatPortfolioDate(credential.issueDate)}.`,
    facts,
    skills: credential.skills,
    media: credential.imageUrl
      ? [
          {
            src: credential.imageUrl,
            alt: `${credential.title} badge or certificate issued by ${credential.issuer}`,
            caption: credential.credentialId
              ? `${credential.issuer} · ${credential.credentialId}`
              : credential.issuer,
          },
        ]
      : undefined,
    links: credential.verification ? [credential.verification] : undefined,
  };
}

export function CredlyBadgeGallery({
  credentials,
}: {
  credentials: readonly Credential[];
}) {
  const [activeFilter, setActiveFilter] = useState<CredentialFilter>("all");
  const [showAllCredentials, setShowAllCredentials] = useState(false);
  const [previewCredential, setPreviewCredential] = useState<Credential | null>(null);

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

  const previewData = useMemo(
    () => (previewCredential ? buildCredentialPreview(previewCredential) : null),
    [previewCredential],
  );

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
            GeeksforGeeks, Udyon Foundation, and the national ITEE Fundamental IT Engineer
            Examination.
          </p>
        </div>
        {credlyBadges.length > 0 ? (
          <a
            className={styles.credlyLink}
            href="https://www.credly.com/users/jehadurre"
            rel="noreferrer noopener"
            target="_blank"
          >
            <span>View Credly profile ({credlyBadges.length} badges)</span>
            <span className="sr-only"> (external)</span>
            <ArrowUpRightIcon className={styles.externalIcon} size={14} />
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
                    <button
                      aria-label={`Preview ${badge.title} badge`}
                      className={styles.badgeArtworkButton}
                      onClick={() => setPreviewCredential(badge)}
                      type="button"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={`${badge.title} badge issued by ${badge.issuer}`}
                        decoding="async"
                        height={88}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        src={resolveBadgeSrc(badge.imageUrl!)}
                        width={88}
                      />
                    </button>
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
                      <div className={styles.badgeActions}>
                        <button
                          className={styles.previewChip}
                          onClick={() => setPreviewCredential(badge)}
                          type="button"
                        >
                          <EyeIcon size={13} />
                          <span>Preview</span>
                        </button>
                        {badge.verification ? (
                          <a
                            className={styles.verifyLink}
                            href={badge.verification.url}
                            rel="noreferrer noopener"
                            target="_blank"
                          >
                            <span>Verify</span>
                            <span className="sr-only">
                              {" "}
                              on Credly (external)
                            </span>
                            <ArrowUpRightIcon
                              className={styles.externalIcon}
                              size={13}
                            />
                          </a>
                        ) : null}
                      </div>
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
                      {credential.badgeLabel ? (
                        <span className={styles.distinctionBadge}>
                          {credential.badgeLabel}
                        </span>
                      ) : credential.grade ? (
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
                    <div className={styles.cardActionRow}>
                      <button
                        className={styles.previewChip}
                        onClick={() => setPreviewCredential(credential)}
                        type="button"
                      >
                        <EyeIcon size={13} />
                        <span>{credential.imageUrl ? "Preview" : "Details"}</span>
                      </button>
                      {credential.verification ? (
                        <a
                          className={styles.verifyLink}
                          href={credential.verification.url}
                          rel="noreferrer noopener"
                          target="_blank"
                        >
                          <span>{credential.verification.label}</span>
                          <span className="sr-only"> (external)</span>
                          <ArrowUpRightIcon
                            className={styles.externalIcon}
                            size={13}
                          />
                        </a>
                      ) : (
                        <p className={styles.verificationUnavailable}>
                          Public verification link unavailable
                        </p>
                      )}
                    </div>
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

      <PreviewModal
        item={previewData}
        onClose={() => setPreviewCredential(null)}
      />
    </aside>
  );
}
