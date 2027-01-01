"use client";

import { useMemo, useState } from "react";
import type { JourneyEntry } from "@/content";
import {
  formatPortfolioDate,
  journeyKindLabels,
  journeyKindOrder,
  sortJourneyEntries,
} from "@/lib/journey";
import { siteUrl } from "@/lib/site-url";
import { ArrowUpRightIcon, EyeIcon } from "./Icons";
import { PreviewModal, type PreviewModalData } from "./PreviewModal";
import styles from "./JourneyTimeline.module.css";

type JourneyFilter = "all" | JourneyEntry["kind"];

function resolveThumbnailSrc(src: string): string {
  return src.startsWith("/") ? siteUrl(src) : src;
}

function buildJourneyPreview(entry: JourneyEntry): PreviewModalData {
  const dateLabel = entry.ongoing
    ? `${formatPortfolioDate(entry.startDate)} — Present`
    : entry.endDate
      ? `${formatPortfolioDate(entry.startDate)} to ${formatPortfolioDate(entry.endDate)}`
      : formatPortfolioDate(entry.startDate);

  const facts: { label: string; value: string }[] = [];
  if (entry.organization) {
    facts.push({ label: "Organization", value: entry.organization });
  }
  facts.push({ label: "Date", value: dateLabel });
  if (entry.location) {
    facts.push({ label: "Location", value: entry.location });
  }
  if (entry.roleType) {
    facts.push({ label: "Role / Context", value: entry.roleType });
  }

  return {
    title: entry.title,
    categoryLabel: journeyKindLabels[entry.kind],
    badgeLabel: entry.badgeLabel,
    subtitle: entry.organization,
    dateLabel,
    summary: entry.summary,
    highlights: entry.highlights,
    facts,
    skills: entry.skills,
    media: entry.previewMedia,
    links: entry.evidence,
  };
}

export function JourneyTimeline({
  entries,
}: {
  entries: readonly JourneyEntry[];
}) {
  const [activeKind, setActiveKind] = useState<JourneyFilter>("all");
  const [previewEntry, setPreviewEntry] = useState<JourneyEntry | null>(null);
  const sorted = useMemo(() => sortJourneyEntries(entries), [entries]);

  const countsByKind = useMemo(
    () =>
      new Map(
        journeyKindOrder.map((kind) => [
          kind,
          sorted.filter((entry) => entry.kind === kind).length,
        ]),
      ),
    [sorted],
  );

  const visibleEntries = useMemo(
    () =>
      activeKind === "all"
        ? sorted
        : sorted.filter((entry) => entry.kind === activeKind),
    [activeKind, sorted],
  );

  const previewData = useMemo(
    () => (previewEntry ? buildJourneyPreview(previewEntry) : null),
    [previewEntry],
  );

  return (
    <div className={styles.wrapper}>
      <ul className={styles.coverage} aria-label="Journey record coverage">
        {journeyKindOrder.map((kind) => {
          const count = countsByKind.get(kind) ?? 0;
          const isSelected = activeKind === kind;

          return (
            <li data-empty={count === 0} data-selected={isSelected} key={kind}>
              <button
                aria-pressed={isSelected}
                className={styles.coverageButton}
                onClick={() =>
                  setActiveKind((current) => (current === kind ? "all" : kind))
                }
                type="button"
              >
                <span className={styles.coverageKind}>{journeyKindLabels[kind]}</span>
                <strong className={styles.coverageCount}>
                  {count > 0
                    ? `${count} dated ${count === 1 ? "record" : "records"}`
                    : "No verified dated record listed"}
                </strong>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={styles.filterHeader}>
        <p className={styles.filterSummary} aria-live="polite" role="status">
          Showing <strong>{visibleEntries.length}</strong> of {sorted.length} records
          {activeKind !== "all" ? ` in ${journeyKindLabels[activeKind]}` : ""}.
        </p>
        {activeKind !== "all" ? (
          <button
            className={styles.resetButton}
            onClick={() => setActiveKind("all")}
            type="button"
          >
            Show full chronology
          </button>
        ) : null}
      </div>

      {visibleEntries.length > 0 ? (
        <ol className={styles.timeline} aria-label="Chronological journey">
          {visibleEntries.map((entry) => {
            const hasMedia = Boolean(entry.previewMedia && entry.previewMedia.length > 0);
            const firstMedia = entry.previewMedia?.[0];

            return (
              <li
                className={styles.item}
                data-distinction={entry.badgeLabel ? "true" : undefined}
                data-kind={entry.kind}
                key={entry.slug}
              >
                <div className={styles.dateColumn}>
                  <p className={styles.dateRange}>
                    <time data-role="start-date" dateTime={entry.startDate}>
                      {formatPortfolioDate(entry.startDate)}
                    </time>
                    {entry.ongoing ? (
                      <span> — Present</span>
                    ) : entry.endDate ? (
                      <>
                        <span aria-hidden="true"> to </span>
                        <time dateTime={entry.endDate}>
                          {formatPortfolioDate(entry.endDate)}
                        </time>
                      </>
                    ) : null}
                  </p>
                  {entry.location ? (
                    <p className={styles.location}>{entry.location}</p>
                  ) : null}
                </div>

                <div className={styles.card}>
                  <div className={styles.cardLayout} data-has-thumb={hasMedia}>
                    <div className={styles.cardMain}>
                      <p className={styles.meta}>
                        <span className={styles.kindTag} data-kind={entry.kind}>
                          {journeyKindLabels[entry.kind]}
                        </span>
                        {entry.badgeLabel ? (
                          <span className={styles.distinctionTag}>
                            {entry.badgeLabel}
                          </span>
                        ) : null}
                        {entry.organization ? (
                          <span className={styles.org}>{entry.organization}</span>
                        ) : null}
                        {entry.roleType ? (
                          <span className={styles.roleType}>{entry.roleType}</span>
                        ) : null}
                      </p>

                      <h3>{entry.title}</h3>
                      <p className={styles.summary}>{entry.summary}</p>

                      {entry.highlights && entry.highlights.length > 0 ? (
                        <ul className={styles.highlights}>
                          {entry.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      ) : null}

                      {entry.skills && entry.skills.length > 0 ? (
                        <div className={styles.skills}>
                          {entry.skills.slice(0, 8).map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      ) : null}

                      <div className={styles.actionsRow}>
                        <button
                          className={styles.previewButton}
                          onClick={() => setPreviewEntry(entry)}
                          type="button"
                        >
                          <EyeIcon size={14} />
                          <span>
                            {hasMedia
                              ? entry.previewMedia && entry.previewMedia.length > 1
                                ? `Preview (${entry.previewMedia.length} files)`
                                : "Preview certificate"
                              : "Preview details"}
                          </span>
                        </button>

                        {entry.evidence && entry.evidence.length > 0 ? (
                          <div className={styles.links}>
                            {entry.evidence.map((evidence) => (
                              <a
                                href={evidence.url}
                                key={evidence.url}
                                rel="noreferrer noopener"
                                target="_blank"
                              >
                                <span>{evidence.label}</span>
                                <span className="sr-only"> (external)</span>
                                <ArrowUpRightIcon
                                  className={styles.externalIcon}
                                  size={13}
                                />
                              </a>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {firstMedia ? (
                      <button
                        aria-label={`Open full preview for ${entry.title}`}
                        className={styles.thumbPreview}
                        onClick={() => setPreviewEntry(entry)}
                        type="button"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={firstMedia.alt}
                          decoding="async"
                          loading="lazy"
                          referrerPolicy={
                            firstMedia.src.startsWith("https://")
                              ? "no-referrer"
                              : undefined
                          }
                          src={resolveThumbnailSrc(firstMedia.src)}
                        />
                        <span className={styles.thumbCaption}>
                          {entry.previewMedia && entry.previewMedia.length > 1
                            ? `Preview · ${entry.previewMedia.length} images`
                            : "Click to preview"}
                        </span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className={styles.empty}>
          <h3>No verified dated journey records are listed yet</h3>
          <p>
            Professional events will appear here only after a public date and source can
            be verified.
          </p>
        </div>
      )}

      <PreviewModal item={previewData} onClose={() => setPreviewEntry(null)} />
    </div>
  );
}
