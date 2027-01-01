"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { EvidenceLink, PreviewMediaItem } from "@/content";
import { siteUrl } from "@/lib/site-url";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./Icons";
import styles from "./PreviewModal.module.css";

export interface PreviewModalFact {
  label: string;
  value: string;
}

export interface PreviewModalData {
  title: string;
  categoryLabel?: string;
  badgeLabel?: string;
  subtitle?: string;
  dateLabel?: string;
  summary?: string;
  highlights?: readonly string[];
  facts?: readonly PreviewModalFact[];
  skills?: readonly string[];
  media?: readonly PreviewMediaItem[];
  links?: readonly EvidenceLink[];
  internalLink?: {
    label: string;
    href: string;
  };
}

function resolveMediaSrc(src: string): string {
  return src.startsWith("/") ? siteUrl(src) : src;
}

export function PreviewModal({
  item,
  onClose,
}: {
  item: PreviewModalData | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const descId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [galleryState, setGalleryState] = useState<{
    itemKey: string;
    index: number;
    zoomed: boolean;
  }>({ itemKey: "", index: 0, zoomed: false });

  const itemKey = item ? `${item.title}|${item.media?.[0]?.src ?? ""}` : "";
  const media = item?.media ?? [];
  const rawIndex = galleryState.itemKey === itemKey ? galleryState.index : 0;
  const safeIndex = rawIndex < media.length ? rawIndex : 0;
  const isZoomed = galleryState.itemKey === itemKey && galleryState.zoomed;
  const activeMedia = media[safeIndex];

  const stepIndex = (delta: number) => {
    if (media.length <= 1) return;
    setGalleryState((current) => {
      const base = current.itemKey === itemKey ? current.index : 0;
      return {
        itemKey,
        index: (base + delta + media.length) % media.length,
        zoomed: false,
      };
    });
  };

  const toggleZoom = () => {
    setGalleryState((current) => ({
      itemKey,
      index: current.itemKey === itemKey ? current.index : 0,
      zoomed: current.itemKey === itemKey ? !current.zoomed : true,
    }));
  };

  useEffect(() => {
    if (!item) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight" && media.length > 1) {
        event.preventDefault();
        setGalleryState((current) => {
          const base = current.itemKey === itemKey ? current.index : 0;
          return { itemKey, index: (base + 1) % media.length, zoomed: false };
        });
      } else if (event.key === "ArrowLeft" && media.length > 1) {
        event.preventDefault();
        setGalleryState((current) => {
          const base = current.itemKey === itemKey ? current.index : 0;
          return {
            itemKey,
            index: (base - 1 + media.length) % media.length,
            zoomed: false,
          };
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [item, itemKey, media.length, onClose]);

  if (!item || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        aria-describedby={item.summary ? descId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className={styles.dialog}
        data-has-media={media.length > 0}
        role="dialog"
      >
        <div className={styles.topBar}>
          <div className={styles.topPills}>
            {item.categoryLabel ? (
              <span className={styles.categoryPill}>{item.categoryLabel}</span>
            ) : null}
            {item.badgeLabel ? (
              <span className={styles.distinctionPill}>{item.badgeLabel}</span>
            ) : null}
          </div>

          <button
            aria-label="Close preview"
            className={styles.closeButton}
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            <CloseIcon size={15} />
            <span>Close</span>
          </button>
        </div>

        <div className={styles.body}>
          {activeMedia ? (
            <div className={styles.mediaPane}>
              <figure className={styles.figure}>
                <div
                  className={styles.imageStage}
                  data-zoomed={isZoomed ? "true" : "false"}
                >
                  <button
                    aria-label={
                      isZoomed
                        ? "Zoom out preview image"
                        : "Zoom in preview image"
                    }
                    className={styles.zoomToggle}
                    onClick={toggleZoom}
                    type="button"
                  >
                    {isZoomed ? (
                      <>
                        <ZoomOutIcon size={14} />
                        <span>Reset zoom</span>
                      </>
                    ) : (
                      <>
                        <ZoomInIcon size={14} />
                        <span>Zoom</span>
                      </>
                    )}
                  </button>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={activeMedia.alt}
                    className={styles.previewImage}
                    decoding="async"
                    onClick={toggleZoom}
                    referrerPolicy={
                      activeMedia.src.startsWith("https://")
                        ? "no-referrer"
                        : undefined
                    }
                    src={resolveMediaSrc(activeMedia.src)}
                  />
                </div>
                {activeMedia.caption ? (
                  <figcaption className={styles.caption}>
                    {activeMedia.caption}
                  </figcaption>
                ) : null}
              </figure>

              {media.length > 1 ? (
                <div className={styles.galleryControls}>
                  <button
                    aria-label="Previous preview image"
                    className={styles.navButton}
                    onClick={() => stepIndex(-1)}
                    type="button"
                  >
                    <ChevronLeftIcon size={15} />
                    <span>Prev</span>
                  </button>
                  <div className={styles.thumbStrip}>
                    {media.map((mediaItem, index) => (
                      <button
                        aria-label={`View image ${index + 1} of ${media.length}`}
                        aria-pressed={index === safeIndex}
                        className={styles.thumbButton}
                        data-active={index === safeIndex}
                        key={mediaItem.src}
                        onClick={() =>
                          setGalleryState({ itemKey, index, zoomed: false })
                        }
                        type="button"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt=""
                          decoding="async"
                          referrerPolicy={
                            mediaItem.src.startsWith("https://")
                              ? "no-referrer"
                              : undefined
                          }
                          src={resolveMediaSrc(mediaItem.src)}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    aria-label="Next preview image"
                    className={styles.navButton}
                    onClick={() => stepIndex(1)}
                    type="button"
                  >
                    <span>Next</span>
                    <ChevronRightIcon size={15} />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className={styles.detailsPane}>
            <div className={styles.headerBlock}>
              <h2 className={styles.title} id={titleId}>
                {item.title}
              </h2>
              {item.subtitle || item.dateLabel ? (
                <p className={styles.subtitle}>
                  {item.subtitle ? <strong>{item.subtitle}</strong> : null}
                  {item.subtitle && item.dateLabel ? " · " : null}
                  {item.dateLabel ? <span>{item.dateLabel}</span> : null}
                </p>
              ) : null}
            </div>

            {item.summary ? (
              <p className={styles.summary} id={descId}>
                {item.summary}
              </p>
            ) : null}

            {item.facts && item.facts.length > 0 ? (
              <dl className={styles.facts}>
                {item.facts.map((fact) => (
                  <div key={`${fact.label}-${fact.value}`}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {item.highlights && item.highlights.length > 0 ? (
              <ul className={styles.highlights}>
                {item.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            ) : null}

            {item.skills && item.skills.length > 0 ? (
              <div className={styles.skills}>
                {item.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            ) : null}

            {(item.links && item.links.length > 0) || item.internalLink ? (
              <div className={styles.actions}>
                {item.internalLink ? (
                  <a
                    className={styles.primaryAction}
                    href={siteUrl(item.internalLink.href)}
                    onClick={onClose}
                  >
                    {item.internalLink.label}
                  </a>
                ) : null}
                {item.links?.map((link, idx) => (
                  <a
                    className={
                      idx === 0 && !item.internalLink
                        ? styles.primaryAction
                        : styles.secondaryAction
                    }
                    href={link.url}
                    key={link.url}
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRightIcon className={styles.externalIcon} size={15} />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
