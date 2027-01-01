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

const outerPetals = Array.from({ length: 18 }, (_, index) => index * 20);
const middlePetals = Array.from({ length: 14 }, (_, index) =>
  Math.round(index * (360 / 14) + 7),
);
const innerPetals = Array.from({ length: 10 }, (_, index) => index * 36 + 4);

const networkEdges = [
  "M82 180 L176 122 L250 178 L360 110",
  "M638 182 L552 132 L468 190 L360 110",
  "M64 368 L166 322 L248 372 L360 300",
  "M656 372 L554 318 L470 372 L360 300",
  "M166 322 L176 122",
  "M554 318 L552 132",
  "M248 372 L224 500 L360 540",
  "M470 372 L498 500 L360 540",
] as const;

const networkNodes = [
  [82, 180, 7],
  [176, 122, 9],
  [250, 178, 6],
  [360, 110, 8],
  [638, 182, 7],
  [552, 132, 9],
  [468, 190, 6],
  [64, 368, 7],
  [166, 322, 9],
  [248, 372, 6],
  [656, 372, 7],
  [554, 318, 9],
  [470, 372, 6],
  [224, 500, 7],
  [360, 540, 9],
  [498, 500, 7],
] as const;

/**
 * Static, decorative counterpart to the WebGL signature experience.
 * Meaningful hero text must remain adjacent HTML, so this graphic stays hidden
 * from assistive technology in loading and fallback states.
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
        <g className={styles.guide} data-motif="orbit">
          <circle cx="360" cy="300" r="244" />
          <circle cx="360" cy="300" r="176" />
          <path d="M94 300 H626" />
          <path d="M360 44 V556" />
        </g>

        <g data-motif="chrysanthemum">
          <g className={styles.outerPetals}>
            {outerPetals.map((rotation) => (
              <path
                d="M360 300 C402 252 468 224 592 238 C574 292 486 324 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <g className={styles.middlePetals}>
            {middlePetals.map((rotation) => (
              <path
                d="M360 300 C392 266 438 248 520 258 C506 302 444 318 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <g className={styles.innerPetals}>
            {innerPetals.map((rotation) => (
              <path
                d="M360 300 C378 278 408 270 458 280 C444 310 408 316 360 300 Z"
                key={rotation}
                transform={`rotate(${rotation} 360 300)`}
              />
            ))}
          </g>
          <circle className={styles.pollenRing} cx="360" cy="300" r="52" />
          <circle className={styles.pollenCore} cx="360" cy="300" r="28" />
        </g>

        <g className={styles.network} data-motif="software-network">
          {networkEdges.map((path) => (
            <path d={path} key={path} />
          ))}
          {networkNodes.map(([cx, cy, radius]) => (
            <circle cx={cx} cy={cy} key={`${cx}-${cy}`} r={radius} />
          ))}
        </g>

        <g className={styles.avatar} data-motif="avatar-silhouette">
          <path
            className={styles.avatarHalo}
            d="M360 148 C302 148 268 193 274 250 C277 281 294 306 312 322 C306 352 280 372 244 390 C197 414 170 462 166 534 H554 C550 462 523 414 476 390 C440 372 414 352 408 322 C426 306 443 281 446 250 C452 193 418 148 360 148 Z"
          />
          <path
            className={styles.avatarBody}
            d="M360 158 C313 158 286 195 290 244 C293 279 312 301 330 314 L326 346 C316 363 291 377 257 394 C218 414 194 452 188 516 H532 C526 452 502 414 463 394 C429 377 404 363 394 346 L390 314 C408 301 427 279 430 244 C434 195 407 158 360 158 Z"
          />
          <path
            className={styles.avatarCut}
            d="M316 218 C326 202 342 194 360 194 C378 194 394 202 404 218 C392 212 380 210 360 210 C340 210 328 212 316 218 Z"
          />
          <path
            className={styles.avatarDetail}
            d="M324 254 C336 261 348 263 360 263 C372 263 384 261 396 254 M342 286 C353 292 367 292 378 286 M326 346 C344 357 376 357 394 346"
          />
        </g>

        <g className={styles.foregroundNodes} data-motif="network-foreground">
          <path d="M112 458 L214 432 L286 474" />
          <path d="M608 458 L506 432 L434 474" />
          <circle cx="112" cy="458" r="8" />
          <circle cx="214" cy="432" r="6" />
          <circle cx="286" cy="474" r="5" />
          <circle cx="608" cy="458" r="8" />
          <circle cx="506" cy="432" r="6" />
          <circle cx="434" cy="474" r="5" />
        </g>
      </svg>
    </div>
  );
}
