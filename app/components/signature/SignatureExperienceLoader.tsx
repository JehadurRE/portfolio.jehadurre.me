"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  AlternativeRendering,
  SIGNATURE_VIEWBOX,
} from "./AlternativeRendering";
import type { SignatureExperienceProps } from "./SignatureExperience";
import styles from "./SignatureExperience.module.css";

type SignatureExperienceComponent = ComponentType<SignatureExperienceProps>;
type SignatureExperienceModule = {
  SignatureExperience: SignatureExperienceComponent;
};

type SignatureExperienceLoaderProps = SignatureExperienceProps & {
  loadExperience?: () => Promise<SignatureExperienceModule>;
};

type IdleCapableWindow = Window &
  typeof globalThis & {
    cancelIdleCallback?: (handle: number) => void;
    requestIdleCallback?: (
      callback: IdleRequestCallback,
      options?: IdleRequestOptions,
    ) => number;
  };

const loadSignatureExperience = () => import("./SignatureExperience");

/**
 * Keeps the static composition in the server-rendered hero, then requests the
 * Three.js island after hydration when the hero is visible or the browser is idle.
 */
export function SignatureExperienceLoader({
  loadExperience = loadSignatureExperience,
  onReady,
  quality,
  reducedMotion,
}: SignatureExperienceLoaderProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [Experience, setExperience] =
    useState<SignatureExperienceComponent | null>(null);
  const [loadState, setLoadState] = useState<
    "waiting" | "loading" | "loaded" | "failure"
  >("waiting");

  useEffect(() => {
    if (reducedMotion) return;

    const browserWindow = window as IdleCapableWindow;
    let disposed = false;
    let started = false;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    let observer: IntersectionObserver | undefined;

    const stopSchedulers = () => {
      observer?.disconnect();
      if (idleHandle !== undefined) {
        browserWindow.cancelIdleCallback?.(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        browserWindow.clearTimeout(timeoutHandle);
      }
    };

    const beginLoad = () => {
      if (disposed || started) return;

      started = true;
      stopSchedulers();
      setLoadState("loading");

      void loadExperience()
        .then(({ SignatureExperience }) => {
          if (disposed) return;
          setExperience(() => SignatureExperience);
          setLoadState("loaded");
        })
        .catch(() => {
          if (disposed) return;
          setLoadState("failure");
        });
    };

    if (hostRef.current && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some(({ isIntersecting }) => isIntersecting)) {
            beginLoad();
          }
        },
        { rootMargin: "160px" },
      );
      observer.observe(hostRef.current);
    }

    if (browserWindow.requestIdleCallback) {
      idleHandle = browserWindow.requestIdleCallback(beginLoad, {
        timeout: 1800,
      });
    } else {
      timeoutHandle = browserWindow.setTimeout(beginLoad, 600);
    }

    return () => {
      disposed = true;
      stopSchedulers();
    };
  }, [loadExperience, reducedMotion]);

  const alternativeState = reducedMotion
    ? "reduced-motion"
    : loadState === "failure"
      ? "failure"
      : "loading";

  return (
    <div
      className={styles.loader}
      data-load-state={reducedMotion ? "reduced-motion" : loadState}
      data-testid="signature-experience-loader"
      ref={hostRef}
      style={{
        aspectRatio: `${SIGNATURE_VIEWBOX.width} / ${SIGNATURE_VIEWBOX.height}`,
      }}
    >
      {Experience ? (
        <Experience
          onReady={onReady}
          quality={quality}
          reducedMotion={reducedMotion}
        />
      ) : (
        <AlternativeRendering state={alternativeState} />
      )}
    </div>
  );
}
