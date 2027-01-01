"use client";

import { useEffect, useState } from "react";
import styles from "./SectionRail.module.css";

const sections = [
  { id: "introduction", label: "Intro" },
  { id: "selected-work", label: "Work" },
  { id: "capabilities", label: "Capabilities" },
  { id: "research", label: "Research" },
  { id: "journey", label: "Journey" },
  { id: "writing", label: "Writing" },
  { id: "contact", label: "Contact" },
] as const;

export function SectionRail() {
  const [activeId, setActiveId] = useState<string>("introduction");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));

      const threshold = window.innerHeight * 0.36;
      let current = "introduction";
      for (const section of sections) {
        const node =
          document.getElementById(section.id) ??
          document.querySelector<HTMLElement>(
            `[data-narrative-section="${section.id}"]`,
          );
        if (node && node.getBoundingClientRect().top <= threshold) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    const schedule = () => {
      if (rafId === 0) rafId = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <nav
      aria-label="Page sections"
      className={styles.rail}
    >
      <div className={styles.track} aria-hidden="true">
        <div
          className={styles.fill}
          style={{ transform: `scaleY(${progress.toFixed(3)})` }}
        />
      </div>
      <ul className={styles.list}>
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                aria-current={isActive ? "location" : undefined}
                className={styles.link}
                data-active={isActive}
                href={`#${section.id}`}
              >
                <span className={styles.label}>{section.label}</span>
                <span className={styles.dot} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
