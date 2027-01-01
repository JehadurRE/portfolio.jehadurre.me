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
import type { AvatarPose } from "@/app/model/JehadurRE";
import { NetworkNodeIcon, OrbitIcon, RotateCcwIcon } from "../Icons";
import { AlternativeRendering, SIGNATURE_VIEWBOX } from "./AlternativeRendering";
import styles from "./SignatureExperience.module.css";
import type { SignatureQuality } from "./chrysanthemum-layout";
import { useMotionController } from "./motion-controller";
import { SignatureScene, type CameraPreset } from "./SignatureScene";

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

function readResolvedTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "dark";
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function useResolvedTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">(() => readResolvedTheme());

  useEffect(() => {
    const sync = () => setTheme(readResolvedTheme());
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    media?.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      media?.removeEventListener("change", sync);
    };
  }, []);

  return theme;
}

const cameraPresetOptions: readonly { id: CameraPreset; label: string }[] = [
  { id: "stage", label: "Stage" },
  { id: "portrait", label: "Portrait" },
  { id: "bloom", label: "Bloom" },
];

const poseOptions: readonly { id: AvatarPose; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "typing", label: "Typing" },
  { id: "floating", label: "Float" },
];

export function SignatureExperience({
  onReady,
  quality,
  reducedMotion: requestedReducedMotion,
}: SignatureExperienceProps) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [frameElement, setFrameElement] = useState<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("stage");
  const [pose, setPose] = useState<AvatarPose>("idle");
  const [autoRotate, setAutoRotate] = useState(false);
  const [manualMorph, setManualMorph] = useState<number | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const resolvedTheme = useResolvedTheme();

  const webGLAvailable = useSyncExternalStore(
    subscribeToWebGLAvailability,
    getWebGLAvailability,
    () => null,
  );
  const motion = useMotionController(frameElement, quality, requestedReducedMotion);
  const didNotifyReady = useRef(false);
  const removeContextLossListener = useRef<(() => void) | null>(null);

  const effectiveNetworkProgress =
    manualMorph !== null ? manualMorph : motion.networkProgress;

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

  const handleResetView = useCallback(() => {
    setCameraPreset("stage");
    setAutoRotate(false);
    setManualMorph(null);
    setResetToken((token) => token + 1);
  }, []);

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
      aria-label="Interactive 3D portrait and chrysanthemum studio stage"
      className={styles.frame}
      data-animating={motion.isAnimating ? "true" : "false"}
      data-network-progress={effectiveNetworkProgress.toFixed(3)}
      data-parallax-x={motion.parallax[0].toFixed(3)}
      data-parallax-y={motion.parallax[1].toFixed(3)}
      data-pose={pose}
      data-preset={cameraPreset}
      data-quality={quality}
      data-ready={ready ? "true" : "false"}
      data-stage-theme={resolvedTheme}
      data-testid="signature-experience"
      ref={setFrameElement}
      role="region"
      style={{
        aspectRatio: `${SIGNATURE_VIEWBOX.width} / ${SIGNATURE_VIEWBOX.height}`,
      }}
    >
      <div className={styles.stageSurface}>
        <AlternativeRendering className={styles.alternative} state="loading" />
        <CanvasBoundary onFailure={handleFailure}>
          <Canvas
            aria-hidden="true"
            camera={{ fov: 32, position: [0.15, 0.15, 7.65] }}
            className={styles.canvas}
            dpr={motion.dpr}
            frameloop={motion.isAnimating ? "always" : "never"}
            gl={canvasOptions}
            onCreated={handleCreated}
            shadows
          >
            <Suspense fallback={null}>
              <SignatureScene
                autoRotate={autoRotate}
                cameraPreset={cameraPreset}
                networkProgress={effectiveNetworkProgress}
                onReady={handleReady}
                parallax={motion.parallax}
                pose={pose}
                quality={quality}
                reducedMotion={motion.reducedMotion}
                resetToken={resetToken}
                theme={resolvedTheme}
              />
            </Suspense>
          </Canvas>
        </CanvasBoundary>

        <div className={styles.stageBadge} aria-hidden="true">
          <span className={styles.stageDot} />
          <span>Drag to orbit · Scroll to zoom</span>
        </div>

        <div
          aria-label="3D stage controls"
          className={styles.controlDock}
          role="toolbar"
        >
          <div className={styles.controlGroup} aria-label="Camera angle">
            {cameraPresetOptions.map((option) => (
              <button
                aria-pressed={cameraPreset === option.id}
                className={styles.controlButton}
                data-active={cameraPreset === option.id}
                key={option.id}
                onClick={() => {
                  setCameraPreset(option.id);
                  setResetToken((token) => token + 1);
                }}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>

          <span className={styles.dockDivider} aria-hidden="true" />

          <div className={styles.controlGroup} aria-label="Avatar animation">
            {poseOptions.map((option) => (
              <button
                aria-pressed={pose === option.id}
                className={styles.controlButton}
                data-active={pose === option.id}
                key={option.id}
                onClick={() => setPose(option.id)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>

          <span className={styles.dockDivider} aria-hidden="true" />

          <div className={styles.controlGroup} aria-label="Scene toggles">
            <button
              aria-pressed={effectiveNetworkProgress >= 0.5}
              className={styles.controlButton}
              data-active={effectiveNetworkProgress >= 0.5}
              onClick={() =>
                setManualMorph((current) =>
                  current !== null && current >= 0.5 ? 0 : 1,
                )
              }
              type="button"
            >
              <NetworkNodeIcon size={13} />
              <span>{effectiveNetworkProgress >= 0.5 ? "Bloom" : "Network"}</span>
            </button>
            <button
              aria-pressed={autoRotate}
              className={styles.controlButton}
              data-active={autoRotate}
              onClick={() => setAutoRotate((current) => !current)}
              type="button"
            >
              <OrbitIcon size={13} />
              <span>Spin</span>
            </button>
            <button
              className={styles.controlButton}
              onClick={handleResetView}
              type="button"
            >
              <RotateCcwIcon size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
