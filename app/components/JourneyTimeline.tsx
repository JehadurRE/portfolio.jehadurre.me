"use client";

import { useMemo, useState } from "react";
import type { JourneyEntry } from "@/content";
import {
  formatPortfolioDate,
  journeyKindLabels,
  journeyKindOrder,
  sortJourneyEntries,
} from "@/lib/journey";
import styles from "./JourneyTimeline.module.css";

type JourneyFilter = "all" | JourneyEntry["kind"];

export function JourneyTimeline({
  entries,
}: {
  entries: readonly JourneyEntry[];
}) {
  const [activeKind, setActiveKind] = useState<JourneyFilter>("all");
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
          {visibleEntries.map((entry) => (
            <li className={styles.item} data-kind={entry.kind} key={entry.slug}>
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
                <p className={styles.meta}>
                  <span className={styles.kindTag} data-kind={entry.kind}>
                    {journeyKindLabels[entry.kind]}
                  </span>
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

                {entry.evidence && entry.evidence.length > 0 ? (
                  <div className={styles.links}>
                    {entry.evidence.map((evidence) => (
                      <a
                        href={evidence.url}
                        key={evidence.url}
                        rel="noreferrer noopener"
                        target="_blank"
                      >
                        {evidence.label}
                        <span className={styles.externalNote}> (external)</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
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
    </div>
  );
}
