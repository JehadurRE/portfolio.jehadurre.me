"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function makeProgrammaticallyFocusable(target: HTMLElement) {
  if (!target.matches("a, button, input, select, textarea, [tabindex]")) {
    target.tabIndex = -1;
  }
}

function focusHashTarget(): boolean {
  let id: string;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return false;
  }
  if (!id) return false;

  const target = document.getElementById(id);
  if (!target) return false;

  makeProgrammaticallyFocusable(target);
  target.focus({ preventScroll: true });
  return true;
}

function focusRouteTarget() {
  const target = document.querySelector<HTMLElement>(
    "[data-route-focus], main h1",
  );
  if (!target) return;

  makeProgrammaticallyFocusable(target);
  target.focus({ preventScroll: true });
}

export function DeepLinkFocus() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    const pathChanged = previousPathname.current !== pathname;
    previousPathname.current = pathname;

    if (!focusHashTarget() && pathChanged) {
      focusRouteTarget();
    }
  }, [pathname]);

  useEffect(() => {
    const handleHashChange = () => focusHashTarget();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return null;
}
