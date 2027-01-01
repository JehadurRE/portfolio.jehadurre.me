import type { CSSProperties } from "react";
import type { MediaAsset } from "@/content";
import { siteUrl } from "@/lib/site-url";
import styles from "./CaseStudyMedia.module.css";

type CaseStudyMediaProps = {
  media: readonly MediaAsset[];
  projectTitle: string;
};

type VisualMedia = Extract<MediaAsset, { kind: "screenshot" | "diagram" }>;

type MediaFrameStyle = CSSProperties & {
  "--media-aspect": string;
};

function sourceSets(media: VisualMedia) {
  const byType = new Map<string, string[]>();

  for (const source of media.sources) {
    const entries = byType.get(source.type) ?? [];
    entries.push(`${siteUrl(source.src)} ${source.width}w`);
    byType.set(source.type, entries);
  }

  return [...byType.entries()].map(([type, entries]) => ({
    type,
    srcSet: entries.join(", "),
  }));
}

function EvidenceCaption({ media }: { media: MediaAsset }) {
  return (
    <figcaption className={styles.caption}>
      <span>{media.caption}</span>
      <a href={media.evidence.url} rel="noreferrer">
        {media.evidence.label} <span>(external)</span>
      </a>
    </figcaption>
  );
}

function VisualFigure({ media }: { media: VisualMedia }) {
  const frameStyle: MediaFrameStyle = {
    "--media-aspect": `${media.width} / ${media.height}`,
  };

  return (
    <figure className={styles.figure}>
      <div className={styles.visualFrame} style={frameStyle}>
        <picture>
          {sourceSets(media).map((source) => (
            <source
              key={source.type}
              srcSet={source.srcSet}
              sizes="(max-width: 48rem) calc(100vw - 2rem), (max-width: 90rem) 62vw, 58rem"
              type={source.type}
            />
          ))}
          <img
            alt={media.alt}
            decoding="async"
            height={media.height}
            loading="lazy"
            sizes="(max-width: 48rem) calc(100vw - 2rem), (max-width: 90rem) 62vw, 58rem"
            src={siteUrl(media.src)}
            width={media.width}
          />
        </picture>
      </div>
      <EvidenceCaption media={media} />
    </figure>
  );
}

function CodeFigure({ media }: { media: Extract<MediaAsset, { kind: "code" }> }) {
  return (
    <figure className={`${styles.figure} ${styles.codeFigure}`}>
      <div className={styles.codeHeader}>
        <span>{media.sourcePath}</span>
        <span>{media.language}</span>
      </div>
      <pre className={styles.codeBlock} tabIndex={0}>
        <code>{media.code}</code>
      </pre>
      <EvidenceCaption media={media} />
    </figure>
  );
}

export function CaseStudyMedia({ media, projectTitle }: CaseStudyMediaProps) {
  if (media.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="case-study-media-title">
      <div className={styles.heading}>
        <p>Repository material</p>
        <h2 id="case-study-media-title">Decisions in the source</h2>
        <span>
          Selected only where the checked-in artifact clarifies a decision or
          observed output in this Case Study.
        </span>
      </div>
      <div className={styles.mediaList} aria-label={`${projectTitle} source material`}>
        {media.map((item) =>
          item.kind === "code" ? (
            <CodeFigure key={`${item.kind}-${item.sourcePath}`} media={item} />
          ) : (
            <VisualFigure key={`${item.kind}-${item.src}`} media={item} />
          ),
        )}
      </div>
    </section>
  );
}
