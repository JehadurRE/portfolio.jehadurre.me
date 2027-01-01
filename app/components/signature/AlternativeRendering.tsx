import styles from "./AlternativeRendering.module.css";

export const SIGNATURE_VIEWBOX = {
  width: 720,
  height: 600,
} as const;

export type AlternativeRenderingState =
  | "loading"
  | "failure"
  | "reduced-motion"
  | "no-webgl";

type AlternativeRenderingProps = {
  className?: string;
  state?: AlternativeRenderingState;
};

const outerPetals = Array.from({ length: 24 }, (_, index) => index * 15);
const middlePetals = Array.from({ length: 16 }, (_, index) =>
  Math.round(index * (360 / 16) + 7),
);
const innerPetals = Array.from({ length: 12 }, (_, index) => index * 30 + 4);

const networkEdges = [
  "M108 164 L212 114 L360 96 L508 114 L612 164",
  "M86 300 L184 236 L252 300 L184 364 Z",
  "M634 300 L536 236 L468 300 L536 364 Z",
  "M144 452 L254 416 L360 492 L466 416 L576 452",
  "M212 114 L184 236",
  "M508 114 L536 236",
  "M184 364 L254 416",
  "M536 364 L466 416",
] as const;

const networkNodes = [
  [108, 164, 5],
  [212, 114, 7],
  [360, 96, 8],
  [508, 114, 7],
  [612, 164, 5],
  [86, 300, 6],
  [184, 236, 7],
  [184, 364, 7],
  [634, 300, 6],
  [536, 236, 7],
  [536, 364, 7],
  [144, 452, 5],
  [254, 416, 7],
  [360, 492, 8],
  [466, 416, 7],
  [576, 452, 5],
] as const;

/**
 * Architectural chrysanthemum and constellation emblem rendered during initial
 * load, reduced-motion, and no-WebGL states. Hidden from assistive technology
 * because all meaningful hero positioning lives in adjacent semantic HTML.
 */
export function AlternativeRendering({
  className,
  state = "loading",
}: AlternativeRenderingProps) {
  const classes = className ? `${styles.frame} ${className}` : styles.frame;

  return (
    <div
      aria-hidden="true"
      className={classes}
      data-rendering-state={state}
      data-testid="alternative-rendering"
      style={{
        aspectRatio: `${SIGNATURE_VIEWBOX.width} / ${SIGNATURE_VIEWBOX.height}`,
      }}
    >
      <svg
        aria-hidden="true"
        className={styles.composition}
        focusable="false"
        height={SIGNATURE_VIEWBOX.height}
        preserveAspectRatio="xMidYMid meet"
        viewBox={`0 0 ${SIGNATURE_VIEWBOX.width} ${SIGNATURE_VIEWBOX.height}`}
        width={SIGNATURE_VIEWBOX.width}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="chrysanthemumGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5c451" stopOpacity="0.45" />
            <stop offset="46%" stopColor="#e14b86" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#160d18" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="crestBorder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff8ab8" />
            <stop offset="50%" stopColor="#f5c451" />
            <stop offset="100%" stopColor="#6ee7b7" />
          </linearGradient>
        </defs>

        <circle cx="360" cy="300" fill="url(#chrysanthemumGlow)" r="260" />

        <g className={styles.guide} data-motif="orbit">
          <circle cx="360" cy="300" r="248" />
          <circle cx="360" cy="300" r="192" strokeDasharray="4 8" />
          <circle cx="360" cy="300" r="126" />
          <path d="M88 300 H632" />
          <path d="M360 44 V556" />
        </g>

        <g data-motif="chrysanthemum">
          <g className={styles.outerPetals}>
            {outerPetals.map((rotation) => (
              <path
                d="M360 300 C406 266 474 246 588 262 C568 308 482 326 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <g className={styles.middlePetals}>
            {middlePetals.map((rotation) => (
              <path
                d="M360 300 C396 272 442 258 518 270 C502 308 442 318 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <g className={styles.innerPetals}>
            {innerPetals.map((rotation) => (
              <path
                d="M360 300 C382 282 414 276 456 284 C444 310 408 314 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <circle className={styles.pollenRing} cx="360" cy="300" r="88" />
          <circle className={styles.pollenCore} cx="360" cy="300" r="68" />
        </g>

        <g className={styles.network} data-motif="software-network">
          {networkEdges.map((path) => (
            <path d={path} key={path} />
          ))}
          {networkNodes.map(([cx, cy, radius]) => (
            <circle cx={cx} cy={cy} key={`${cx}-${cy}`} r={radius} />
          ))}
        </g>

        {/* Minimal geometric monogram crest rather than a literal silhouette */}
        <g className={styles.avatar} data-motif="avatar-silhouette">
          <circle
            className={styles.crestOuter}
            cx="360"
            cy="300"
            r="74"
            stroke="url(#crestBorder)"
          />
          <circle className={styles.crestInner} cx="360" cy="300" r="58" />
          <path
            className={styles.monogram}
            d="M348 276 V310 C348 321 341 327 331 327 C324 327 319 324 316 319 M366 326 V276 H384 C394 276 400 282 400 291 C400 299 394 304 385 305 L402 326 M366 305 H384"
          />
        </g>

        <g className={styles.foregroundNodes} data-motif="network-foreground">
          <path d="M126 492 L222 466 L296 508" />
          <path d="M594 492 L498 466 L424 508" />
          <circle cx="126" cy="492" r="6" />
          <circle cx="222" cy="466" r="5" />
          <circle cx="296" cy="508" r="4" />
          <circle cx="594" cy="492" r="6" />
          <circle cx="498" cy="466" r="5" />
          <circle cx="424" cy="508" r="4" />
        </g>
      </svg>
    </div>
  );
}
