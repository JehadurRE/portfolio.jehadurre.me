"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { NavigationItem } from "@/content";
import { ThemeController } from "../ThemeController";

export function isNavigationItemCurrent(
  href: string,
  pathname: string,
  hash = "",
): boolean {
  const [hrefPath, hrefHash = ""] = href.split("#", 2);
  const normalizePath = (value: string) => value.replace(/\/+$/u, "") || "/";
  const normalizedHref = normalizePath(hrefPath);
  const normalizedPathname = normalizePath(pathname);

  if (hrefHash) {
    return normalizedPathname === normalizedHref && hash === `#${hrefHash}`;
  }

  return (
    normalizedPathname === normalizedHref ||
    (normalizedHref !== "/" &&
      normalizedPathname.startsWith(`${normalizedHref}/`))
  );
}

function NavigationLinks({
  currentSlug,
  items,
  onNavigate,
}: {
  currentSlug?: string;
  items: readonly NavigationItem[];
  onNavigate?: () => void;
}) {
  return (
    <ul className="site-navigation-list">
      {items.map((item) => {
        const isCurrent = item.slug === currentSlug;

        return (
          <li key={item.slug}>
            <Link
              aria-current={isCurrent ? "location" : undefined}
              className="site-navigation-link"
              href={item.href}
              onNavigate={onNavigate}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("hidden"));
}

export function MobileNavigation({
  currentSlug,
  items,
}: {
  currentSlug?: string;
  items: readonly NavigationItem[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      } else {
        trigger?.focus();
      }
    };
  }, [isOpen]);

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusableElements = getFocusableElements(dialogRef.current);
    const firstElement = focusableElements.at(0);
    const lastElement = focusableElements.at(-1);

    if (!firstElement || !lastElement) return;

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <div className="mobile-navigation">
      <button
        ref={triggerRef}
        aria-controls="mobile-navigation-dialog"
        aria-expanded={isOpen}
        className="mobile-navigation-trigger"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <span aria-hidden="true" className="mobile-navigation-glyph">
          <span />
          <span />
        </span>
        Menu
      </button>

      {isOpen ? (
        <div
          className="mobile-navigation-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setIsOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            aria-labelledby="mobile-navigation-title"
            aria-modal="true"
            className="mobile-navigation-dialog"
            id="mobile-navigation-dialog"
            onKeyDown={handleDialogKeyDown}
            role="dialog"
          >
            <div className="mobile-navigation-heading">
              <p id="mobile-navigation-title">Explore the portfolio</p>
              <button
                ref={closeButtonRef}
                aria-label="Close navigation menu"
                className="mobile-navigation-close"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <nav aria-label="Mobile">
              <NavigationLinks
                currentSlug={currentSlug}
                items={items}
                onNavigate={() => setIsOpen(false)}
              />
            </nav>
            <ThemeController />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function useCurrentHash(): string {
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  return hash;
}

export function SiteNavigation({ items }: { items: readonly NavigationItem[] }) {
  const pathname = usePathname();
  const hash = useCurrentHash();
  const currentSlug = items.find((item) =>
    isNavigationItemCurrent(item.href, pathname, hash),
  )?.slug;

  return (
    <>
      <nav aria-label="Primary" className="desktop-navigation">
        <NavigationLinks currentSlug={currentSlug} items={items} />
      </nav>
      <MobileNavigation currentSlug={currentSlug} items={items} />
    </>
  );
}
