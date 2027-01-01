"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import { AlternativeRendering, SIGNATURE_VIEWBOX } from "./AlternativeRendering";
import styles from "./SignatureExperience.module.css";
import type { SignatureQuality } from "./chrysanthemum-layout";
import { useMotionController } from "./motion-controller";
import { SignatureScene } from "./SignatureScene";

export interface SignatureExperienceProps {
  reducedMotion: boolean;
  quality: SignatureQuality;
  onReady?: () => void;
}

type CanvasBoundaryProps = {
  children: ReactNode;
  onFailure: () => void;
};

class CanvasBoundary extends Component<CanvasBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function subscribeToWebGLAvailability() {
  return () => undefined;
}

function getWebGLAvailability(): boolean | null {
  if (typeof window === "undefined") return null;

  return (
    typeof window.WebGLRenderingContext !== "undefined" ||
    typeof window.WebGL2RenderingContext !== "undefined"
  );
}

export function SignatureExperience({
  onReady,
  quality,
  reducedMotion: requestedReducedMotion,
}: SignatureExperienceProps) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [frameElement, setFrameElement] = useState<HTMLDivElement | null>(null);
  const webGLAvailable = useSyncExternalStore(
    subscribeToWebGLAvailability,
    getWebGLAvailability,
    () => null,
  );
  const motion = useMotionController(frameElement, quality, requestedReducedMotion);
  const didNotifyReady = useRef(false);
  const removeContextLossListener = useRef<(() => void) | null>(null);
  const canvasOptions = useMemo(
    () => ({
      alpha: true,
      antialias: quality !== "low",
      powerPreference: "high-performance" as const,
    }),
    [quality],
  );

  const handleFailure = useCallback(() => {
    setFailed(true);
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
    if (didNotifyReady.current) return;

    didNotifyReady.current = true;
    onReady?.();
  }, [onReady]);

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      removeContextLossListener.current?.();

      const canvas = gl.domElement;
      const handleContextLost = (event: Event) => {
        event.preventDefault();
        handleFailure();
      };
      canvas.addEventListener("webglcontextlost", handleContextLost, { once: true });
      removeContextLossListener.current = () =>
        canvas.removeEventListener("webglcontextlost", handleContextLost);
    },
    [handleFailure],
  );

  useEffect(
    () => () => {
      removeContextLossListener.current?.();
    },
    [],
  );

  if (motion.reducedMotion) {
    return <AlternativeRendering state="reduced-motion" />;
  }

  if (webGLAvailable === null) {
    return <AlternativeRendering state="loading" />;
  }

  if (!webGLAvailable) {
    return <AlternativeRendering state="no-webgl" />;
  }

  if (failed) {
    return <AlternativeRendering state="failure" />;
  }

  return (
    <div
      aria-hidden="true"
      className={styles.frame}
      data-animating={motion.isAnimating ? "true" : "false"}
      data-network-progress={motion.networkProgress.toFixed(3)}
      data-parallax-x={motion.parallax[0].toFixed(3)}
      data-parallax-y={motion.parallax[1].toFixed(3)}
      data-quality={quality}
      data-ready={ready ? "true" : "false"}
      data-testid="signature-experience"
      ref={setFrameElement}
      style={{
        aspectRatio: `${SIGNATURE_VIEWBOX.width} / ${SIGNATURE_VIEWBOX.height}`,
      }}
    >
      <AlternativeRendering className={styles.alternative} state="loading" />
      <CanvasBoundary onFailure={handleFailure}>
        <Canvas
          aria-hidden="true"
          camera={{ fov: 31, position: [0, 0.1, 7.6] }}
          className={styles.canvas}
          dpr={motion.dpr}
          flat
          frameloop={motion.isAnimating ? "always" : "never"}
          gl={canvasOptions}
          onCreated={handleCreated}
        >
          <Suspense fallback={null}>
            <SignatureScene
              networkProgress={motion.networkProgress}
              onReady={handleReady}
              parallax={motion.parallax}
              quality={quality}
              reducedMotion={motion.reducedMotion}
            />
          </Suspense>
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
