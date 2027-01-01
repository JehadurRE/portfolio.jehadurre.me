"use client";

import { useEffect } from "react";

/**
 * Progressive-enhancement observer that gently lifts [data-depth-reveal] cards
 * in 3D perspective as they enter the viewport. Leaves static/no-JS HTML 100%
 * visible and becomes a no-op under prefers-reduced-motion.
 */
export function ScrollDepthObserver() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-depth-reveal]"),
    );
    if (targets.length === 0) return;

    document.documentElement.classList.add("depth-motion-enabled");

    const viewportHeight = window.innerHeight;
    for (const target of targets) {
      const rect = target.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.92) {
        target.dataset.reveal = "visible";
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.dataset.reveal = "visible";
            observer.unobserve(element);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    for (const target of targets) {
      if (target.dataset.reveal !== "visible") {
        observer.observe(target);
      }
    }

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("depth-motion-enabled");
    };
  }, []);

  return null;
}
