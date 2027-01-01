"use client";

import { useRef, type ReactNode } from "react";
import styles from "./InteractiveCard.module.css";

interface InteractiveCardProps {
  as?: "article" | "div" | "li";
  children: ReactNode;
  className?: string;
  id?: string;
  maxTilt?: number;
  viewTransitionName?: string;
}

export function InteractiveCard({
  as = "article",
  children,
  className,
  id,
  maxTilt = 3.2,
  viewTransitionName,
}: InteractiveCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number>(0);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const element = ref.current;
    if (!element) return;

    const { clientX, clientY } = event;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = (clientX - rect.left) / rect.width;
      const relY = (clientY - rect.top) / rect.height;
      const tiltY = (relX - 0.5) * 2 * maxTilt;
      const tiltX = (0.5 - relY) * 2 * maxTilt;

      element.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
      element.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
      element.style.setProperty("--glare-x", `${(relX * 100).toFixed(1)}%`);
      element.style.setProperty("--glare-y", `${(relY * 100).toFixed(1)}%`);
      element.dataset.tilting = "true";
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const element = ref.current;
    if (!element) return;

    element.style.setProperty("--tilt-x", "0deg");
    element.style.setProperty("--tilt-y", "0deg");
    element.dataset.tilting = "false";
  };

  const mergedClassName = className
    ? `${styles.card} ${className}`
    : styles.card;
  const inlineStyle = viewTransitionName
    ? ({ viewTransitionName } as React.CSSProperties)
    : undefined;

  const sharedProps = {
    className: mergedClassName,
    "data-depth-reveal": "",
    id,
    onPointerLeave: handlePointerLeave,
    onPointerMove: handlePointerMove,
    style: inlineStyle,
  };

  if (as === "div") {
    return (
      <div
        {...sharedProps}
        ref={(node) => {
          ref.current = node;
        }}
      >
        {children}
      </div>
    );
  }

  if (as === "li") {
    return (
      <li
        {...sharedProps}
        ref={(node) => {
          ref.current = node;
        }}
      >
        {children}
      </li>
    );
  }

  return (
    <article
      {...sharedProps}
      ref={(node) => {
        ref.current = node;
      }}
    >
      {children}
    </article>
  );
}
