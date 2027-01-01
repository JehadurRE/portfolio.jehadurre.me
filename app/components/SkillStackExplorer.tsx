"use client";

import { useState } from "react";
import { technicalSkillGroups } from "@/content/capabilities";
import styles from "./SkillStackExplorer.module.css";

export function SkillStackExplorer() {
  const [selectedId, setSelectedId] = useState<string>("all");

  const visibleGroups =
    selectedId === "all"
      ? technicalSkillGroups
      : technicalSkillGroups.filter((group) => group.id === selectedId);

  return (
    <div className={styles.explorer}>
      <div className={styles.header}>
        <div>
          <h3>Verified technical stack</h3>
          <p>
            Core technologies validated across public repositories, LinkedIn experience,
            and Google Cloud / Coursera credentials.
          </p>
        </div>

        <div
          aria-label="Filter technical stack domains"
          className={styles.tabs}
          role="group"
        >
          <button
            aria-pressed={selectedId === "all"}
            className={styles.tab}
            data-active={selectedId === "all"}
            onClick={() => setSelectedId("all")}
            type="button"
          >
            All domains
          </button>
          {technicalSkillGroups.map((group) => (
            <button
              aria-pressed={selectedId === group.id}
              className={styles.tab}
              data-active={selectedId === group.id}
              key={group.id}
              onClick={() => setSelectedId(group.id)}
              type="button"
            >
              {group.label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        {visibleGroups.map((group) => (
          <article className={styles.groupCard} key={group.id}>
            <h4>{group.label}</h4>
            <p>{group.summary}</p>
            <ul className={styles.skillList} aria-label={`${group.label} skills`}>
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
