"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import {
  initializeSearchDocuments,
  searchDocuments,
  type SearchDocument,
} from "@/lib/search";
import styles from "./SearchPalette.module.css";

export interface SearchPaletteProps {
  documents: readonly SearchDocument[];
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href]:not([tabindex="-1"]), button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("hidden"));
}

function isPaletteShortcut(event: globalThis.KeyboardEvent): boolean {
  return (
    event.key.toLocaleLowerCase("en") === "k" &&
    (event.ctrlKey || event.metaKey) &&
    !event.altKey
  );
}

export function SearchPalette({ documents }: SearchPaletteProps) {
  const [initializedDocuments] = useState(() =>
    initializeSearchDocuments(documents),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRefs = useRef(new Map<number, HTMLAnchorElement>());
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const resultsId = useId();

  const results = useMemo(
    () => searchDocuments(initializedDocuments ?? [], query),
    [initializedDocuments, query],
  );

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (!isPaletteShortcut(event)) return;
      event.preventDefault();
      setIsOpen((current) => !current);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [isOpen]);

  if (!initializedDocuments) {
    return (
      <p className={styles.unavailable} role="status">
        Search is unavailable. <Link href="/work">Browse work directly.</Link>
      </p>
    );
  }

  function closePalette() {
    setIsOpen(false);
  }

  function moveSelection(nextIndex: number) {
    if (results.length === 0) return;
    const boundedIndex = (nextIndex + results.length) % results.length;
    setSelectedIndex(boundedIndex);
    resultRefs.current.get(boundedIndex)?.focus();
  }

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setSelectedIndex(0);
  }

  function activateSelectedResult() {
    resultRefs.current.get(Math.min(selectedIndex, results.length - 1))?.click();
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveSelection(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveSelection(results.length - 1);
    } else if (event.key === "Enter" && results.length > 0) {
      event.preventDefault();
      activateSelectedResult();
    }
  }

  function handleResultKeyDown(
    event: KeyboardEvent<HTMLAnchorElement>,
    index: number,
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveSelection(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index === 0) {
        setSelectedIndex(0);
        inputRef.current?.focus();
      } else {
        moveSelection(index - 1);
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      moveSelection(0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveSelection(results.length - 1);
    }
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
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

  const resultCountLabel = `${results.length} ${
    results.length === 1 ? "result" : "results"
  }`;

  return (
    <>
      <button
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className={styles.trigger}
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <span className={styles.triggerLabel}>Search</span>
        <span aria-hidden="true" className={styles.shortcut}>
          Ctrl/⌘ K
        </span>
      </button>

      {isOpen
        ? createPortal(
            <div
              className={styles.backdrop}
              onMouseDown={(event) => {
                if (event.currentTarget === event.target) closePalette();
              }}
            >
              <div
                ref={dialogRef}
                aria-describedby={descriptionId}
                aria-labelledby={titleId}
                aria-modal="true"
                className={styles.dialog}
                onKeyDown={handleDialogKeyDown}
                role="dialog"
              >
                <div className={styles.heading}>
                  <h2 id={titleId}>Search the portfolio</h2>
                  <button
                    aria-label="Close search"
                    className={styles.close}
                    onClick={closePalette}
                    type="button"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>

                <div className={styles.searchField}>
                  <label htmlFor={`${resultsId}-query`}>Search projects, research, writing, credentials, and sections</label>
                  <input
                    ref={inputRef}
                    aria-controls={resultsId}
                    autoComplete="off"
                    id={`${resultsId}-query`}
                    onChange={handleQueryChange}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Try Unicode, TypeScript, research, or credentials"
                    type="search"
                    value={query}
                  />
                  <p className={styles.instructions} id={descriptionId}>
                    Type to filter. Use the arrow keys to choose a result, then Enter to open it.
                  </p>
                </div>

                <div className={styles.resultsRegion} id={resultsId}>
                  <p aria-live="polite" className={styles.status} role="status">
                    {resultCountLabel}
                  </p>

                  {results.length > 0 ? (
                    <ul className={styles.resultList}>
                      {results.map(({ document }, index) => (
                        <li key={document.id}>
                          <Link
                            ref={(element) => {
                              if (element) resultRefs.current.set(index, element);
                              else resultRefs.current.delete(index);
                            }}
                            className={styles.resultLink}
                            data-selected={index === selectedIndex}
                            href={document.href}
                            onClick={closePalette}
                            onFocus={() => setSelectedIndex(index)}
                            onKeyDown={(event) =>
                              handleResultKeyDown(event, index)
                            }
                            tabIndex={index === selectedIndex ? 0 : -1}
                          >
                            <span className={styles.resultTitle}>{document.title}</span>
                            <span className={styles.resultKind}>{document.kind}</span>
                            <span className={styles.resultDescription}>
                              {document.description}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className={styles.emptyState}>
                      <p>No portfolio content matches “{query.trim()}”.</p>
                      <ul className={styles.directLinks}>
                        <li><Link href="/work" onClick={closePalette}>Browse work</Link></li>
                        <li><Link href="/research" onClick={closePalette}>Browse research</Link></li>
                        <li><Link href="/writing" onClick={closePalette}>Browse writing</Link></li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
