"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  SIGNATURE_QUALITY,
  type SignatureQuality,
  type Vector3Tuple,
} from "./chrysanthemum-layout";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const COARSE_POINTER_QUERY = "(pointer: coarse)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const NETWORK_START_VIEWPORT_RATIO = 0.95;
const NETWORK_END_VIEWPORT_RATIO = 0.55;

export type MotionControllerState = {
  dpr: number;
  isAnimating: boolean;
  networkProgress: number;
  parallax: Vector3Tuple;
  reducedMotion: boolean;
};

type CapabilityOptions = {
  coarsePointer?: boolean;
  deviceMemory?: number;
  devicePixelRatio?: number;
  hardwareConcurrency?: number;
};

type RectBounds = Pick<DOMRect, "height" | "left" | "top" | "width">;

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
};

function clampUnit(value: number) {
  return Math.min(1, Math.max(0, value));
}

/** Maps the selected-work boundary into one reversible flower-to-network timeline. */
export function calculateNetworkProgress(
  boundaryTop: number,
  viewportHeight: number,
): number {
  if (!Number.isFinite(boundaryTop) || viewportHeight <= 0) return 0;

  const start = viewportHeight * NETWORK_START_VIEWPORT_RATIO;
  const end = viewportHeight * NETWORK_END_VIEWPORT_RATIO;
  return clampUnit((start - boundaryTop) / (start - end));
}

/** Converts a fine pointer position to subtle, normalized movement within the scene frame. */
export function calculatePointerParallax(
  clientX: number,
  clientY: number,
  bounds: RectBounds,
): Vector3Tuple {
  if (bounds.width <= 0 || bounds.height <= 0) return [0, 0, 0];

  const normalizedX = ((clientX - bounds.left) / bounds.width) * 2 - 1;
  const normalizedY = ((clientY - bounds.top) / bounds.height) * 2 - 1;

  const boundedX = Math.min(0.65, Math.max(-0.65, normalizedX * 0.65));
  const boundedY = Math.min(0.45, Math.max(-0.45, normalizedY * -0.45));

  return [boundedX, Object.is(boundedY, -0) ? 0 : boundedY, 0];
}

/** Caps resolution by requested quality and known constrained-device signals. */
export function getCappedDevicePixelRatio(
  quality: SignatureQuality,
  {
    coarsePointer = false,
    deviceMemory,
    devicePixelRatio = 1,
    hardwareConcurrency,
  }: CapabilityOptions = {},
): number {
  const constrainedDevice =
    coarsePointer ||
    (typeof deviceMemory === "number" && deviceMemory <= 4) ||
    (typeof hardwareConcurrency === "number" && hardwareConcurrency <= 4);
  const capabilityCap = constrainedDevice ? 1.5 : 2;
  const requestedCap = SIGNATURE_QUALITY[quality].dpr;
  const normalizedDeviceDpr = Number.isFinite(devicePixelRatio)
    ? Math.max(1, devicePixelRatio)
    : 1;

  return Math.min(normalizedDeviceDpr, requestedCap, capabilityCap);
}

export function shouldAnimateScene({
  documentVisible,
  reducedMotion,
  sceneVisible,
}: {
  documentVisible: boolean;
  reducedMotion: boolean;
  sceneVisible: boolean;
}) {
  return documentVisible && sceneVisible && !reducedMotion;
}

function subscribeToMediaQuery(query: string, listener: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }

  const mediaQuery = window.matchMedia(query);
  mediaQuery.addEventListener("change", listener);
  return () => mediaQuery.removeEventListener("change", listener);
}

function readMediaQuery(query: string) {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(query).matches;
}

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (listener: () => void) => subscribeToMediaQuery(query, listener),
    [query],
  );
  const getSnapshot = useCallback(() => readMediaQuery(query), [query]);
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMotionController(
  frameElement: HTMLDivElement | null,
  quality: SignatureQuality,
  requestedReducedMotion: boolean,
): MotionControllerState {
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const coarsePointer = useMediaQuery(COARSE_POINTER_QUERY);
  const reducedMotion = requestedReducedMotion || prefersReducedMotion;
  const [documentVisible, setDocumentVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );
  const [sceneVisible, setSceneVisible] = useState(false);
  const [networkProgress, setNetworkProgress] = useState(0);
  const [parallax, setParallax] = useState<Vector3Tuple>([0, 0, 0]);

  useEffect(() => {
    const updateVisibility = () =>
      setDocumentVisible(document.visibilityState === "visible");

    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!frameElement) return;

    if (typeof IntersectionObserver === "undefined") {
      const visibilityTimer = window.setTimeout(() => setSceneVisible(true), 0);
      return () => window.clearTimeout(visibilityTimer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setSceneVisible(entry.isIntersecting && entry.intersectionRatio > 0),
      { threshold: [0, 0.01] },
    );
    observer.observe(frameElement);
    return () => observer.disconnect();
  }, [frameElement]);

  useEffect(() => {
    if (reducedMotion || !sceneVisible) return;

    const boundary = document.getElementById("selected-work");
    if (!boundary) return;

    let animationFrame = 0;
    const measure = () => {
      animationFrame = 0;
      setNetworkProgress(
        calculateNetworkProgress(boundary.getBoundingClientRect().top, window.innerHeight),
      );
    };
    const scheduleMeasure = () => {
      if (animationFrame === 0) animationFrame = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);

    return () => {
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      if (animationFrame !== 0) window.cancelAnimationFrame(animationFrame);
    };
  }, [reducedMotion, sceneVisible]);

  useEffect(() => {
    if (!frameElement || !finePointer || reducedMotion) {
      const resetFrame = window.requestAnimationFrame(() => setParallax([0, 0, 0]));
      return () => window.cancelAnimationFrame(resetFrame);
    }

    let animationFrame = 0;
    let latestPointer: Pick<PointerEvent, "clientX" | "clientY"> | null = null;
    const applyPointer = () => {
      animationFrame = 0;
      if (!latestPointer) return;
      setParallax(
        calculatePointerParallax(
          latestPointer.clientX,
          latestPointer.clientY,
          frameElement.getBoundingClientRect(),
        ),
      );
    };
    const handlePointerMove = (event: PointerEvent) => {
      latestPointer = event;
      if (animationFrame === 0) animationFrame = window.requestAnimationFrame(applyPointer);
    };
    const resetPointer = () => {
      latestPointer = null;
      if (animationFrame !== 0) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      setParallax([0, 0, 0]);
    };

    frameElement.addEventListener("pointermove", handlePointerMove, { passive: true });
    frameElement.addEventListener("pointerleave", resetPointer);

    return () => {
      frameElement.removeEventListener("pointermove", handlePointerMove);
      frameElement.removeEventListener("pointerleave", resetPointer);
      if (animationFrame !== 0) window.cancelAnimationFrame(animationFrame);
    };
  }, [finePointer, frameElement, reducedMotion]);

  const navigatorCapabilities =
    typeof navigator === "undefined" ? undefined : (navigator as NavigatorWithMemory);
  const dpr = getCappedDevicePixelRatio(quality, {
    coarsePointer,
    deviceMemory: navigatorCapabilities?.deviceMemory,
    devicePixelRatio: typeof window === "undefined" ? 1 : window.devicePixelRatio,
    hardwareConcurrency: navigatorCapabilities?.hardwareConcurrency,
  });

  return {
    dpr,
    isAnimating: shouldAnimateScene({
      documentVisible,
      reducedMotion,
      sceneVisible,
    }),
    networkProgress: reducedMotion ? 1 : networkProgress,
    parallax:
      !frameElement || !finePointer || reducedMotion ? ([0, 0, 0] as const) : parallax,
    reducedMotion,
  };
}
