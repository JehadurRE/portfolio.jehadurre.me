"use client";

import { useEffect, useState } from "react";

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollTop = window.scrollY;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / scrollable) * 100)));
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        insetBlockStart: 0,
        insetInline: 0,
        zIndex: 60,
        blockSize: "3px",
        background: "transparent",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          inlineSize: `${progress}%`,
          blockSize: "100%",
          background: "linear-gradient(90deg, #e14b86, #f5c451, #6ee7b7)",
          transition: "inline-size 80ms linear",
        }}
      />
    </div>
  );
}
