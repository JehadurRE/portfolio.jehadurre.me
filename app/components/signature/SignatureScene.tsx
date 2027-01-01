import { useEffect, useRef } from "react";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { JehadurRE, type AvatarPose } from "@/app/model/JehadurRE";
import { ProceduralChrysanthemum } from "./ProceduralChrysanthemum";
import {
  clampParallax,
  type SignatureQuality,
  type Vector3Tuple,
} from "./chrysanthemum-layout";

export type CameraPreset = "stage" | "portrait" | "bloom";

export type SignatureSceneProps = {
  autoRotate?: boolean;
  cameraPreset?: CameraPreset;
  networkProgress?: number;
  onReady?: () => void;
  parallax?: Vector3Tuple;
  pose?: AvatarPose;
  quality: SignatureQuality;
  reducedMotion: boolean;
  resetToken?: number;
  theme?: "light" | "dark";
};

const CAMERA_PRESETS: Readonly<
  Record<
    CameraPreset,
    { position: readonly [number, number, number]; target: readonly [number, number, number] }
  >
> = {
  stage: { position: [0.15, 0.15, 7.65], target: [0, -0.28, 0] },
  portrait: { position: [0.35, 0.58, 4.15], target: [0, 0.28, 0.05] },
  bloom: { position: [-1.85, 0.4, 6.45], target: [0, 0.05, -0.55] },
};

function CameraRig({
  autoRotate,
  networkProgress,
  preset,
  reducedMotion,
  resetToken,
}: {
  autoRotate: boolean;
  networkProgress: number;
  preset: CameraPreset;
  reducedMotion: boolean;
  resetToken: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const userInteracting = useRef(false);
  const transitionActive = useRef(true);
  const lastProgress = useRef(networkProgress);
  const targetPosition = useRef(new THREE.Vector3(...CAMERA_PRESETS.stage.position));
  const targetLookAt = useRef(new THREE.Vector3(...CAMERA_PRESETS.stage.target));

  useEffect(() => {
    const config = CAMERA_PRESETS[preset];
    targetPosition.current.set(...config.position);
    targetLookAt.current.set(...config.target);
    transitionActive.current = true;
  }, [preset, resetToken]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const progressChanged = Math.abs(networkProgress - lastProgress.current) > 0.002;
    if (progressChanged && !userInteracting.current) {
      lastProgress.current = networkProgress;
      const config = CAMERA_PRESETS[preset];
      // Subtle scroll-linked camera drift as chrysanthemum morphs into network
      targetPosition.current.set(
        config.position[0] - networkProgress * 0.42,
        config.position[1] + networkProgress * 0.24,
        config.position[2] + networkProgress * 0.48,
      );
      transitionActive.current = true;
    }

    if (transitionActive.current && !userInteracting.current) {
      const alpha = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 5.2);
      camera.position.lerp(targetPosition.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(targetPosition.current) < 0.015 &&
        controls.target.distanceTo(targetLookAt.current) < 0.015
      ) {
        transitionActive.current = false;
      }
    }
  });

  return (
    <OrbitControls
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.85}
      dampingFactor={0.07}
      enableDamping
      enablePan={false}
      enableZoom
      makeDefault
      maxDistance={9.6}
      maxPolarAngle={Math.PI * 0.64}
      minDistance={3.1}
      minPolarAngle={Math.PI * 0.24}
      onEnd={() => {
        userInteracting.current = false;
      }}
      onStart={() => {
        userInteracting.current = true;
        transitionActive.current = false;
      }}
      ref={controlsRef}
    />
  );
}

function StagePedestal({
  networkProgress,
  reducedMotion,
  theme,
}: {
  networkProgress: number;
  reducedMotion: boolean;
  theme: "light" | "dark";
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const isLight = theme === "light";

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const elapsed = clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z = elapsed * 0.24;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -elapsed * 0.14;
    }
  });

  return (
    <group position={[0, -1.9, 0.04]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.4, 48]} />
        <meshStandardMaterial
          color={isLight ? "#efe6e2" : "#1e1226"}
          metalness={isLight ? 0.18 : 0.55}
          opacity={isLight ? 0.88 : 0.8}
          roughness={isLight ? 0.42 : 0.3}
          transparent
        />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.28, 1.36, 64]} />
        <meshStandardMaterial
          color={isLight ? "#b87a14" : "#eab338"}
          emissive={isLight ? "#d99b26" : "#eab338"}
          emissiveIntensity={isLight ? 0.35 + networkProgress * 0.3 : 0.65 + networkProgress * 0.45}
          metalness={0.85}
          opacity={0.82}
          roughness={0.18}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[1.54, 1.58, 64]} />
        <meshStandardMaterial
          color={isLight ? "#941d4d" : "#e14b86"}
          emissive={isLight ? "#b82a63" : "#e14b86"}
          emissiveIntensity={isLight ? 0.3 : 0.55}
          opacity={0.5}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
    </group>
  );
}

export function SignatureScene({
  autoRotate = false,
  cameraPreset = "stage",
  networkProgress = 0,
  onReady,
  parallax = [0, 0, 0],
  pose = "idle",
  quality,
  reducedMotion,
  resetToken = 0,
  theme = "dark",
}: SignatureSceneProps) {
  const composition = useRef<THREE.Group>(null);
  const boundedParallax = clampParallax(parallax);
  const isLight = theme === "light";

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((_, delta) => {
    if (!composition.current || reducedMotion) return;
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 6);
    composition.current.rotation.x = THREE.MathUtils.lerp(
      composition.current.rotation.x,
      boundedParallax[1] * -0.055,
      ease,
    );
    composition.current.rotation.y = THREE.MathUtils.lerp(
      composition.current.rotation.y,
      boundedParallax[0] * 0.095,
      ease,
    );
    composition.current.rotation.z = THREE.MathUtils.lerp(
      composition.current.rotation.z,
      boundedParallax[0] * -0.015,
      ease,
    );
  });

  const sparkleCount = quality === "low" ? 16 : quality === "medium" ? 30 : 44;

  return (
    <>
      {/* Procedural studio softbox reflections — zero external HDRI requests */}
      <Environment frames={1} resolution={256}>
        <Lightformer
          color={isLight ? "#fff9f2" : "#fff1e0"}
          form="rect"
          intensity={isLight ? 2.4 : 1.75}
          position={[0, 6, 3]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          color={isLight ? "#f497bc" : "#ec4899"}
          form="rect"
          intensity={isLight ? 1.4 : 2.6}
          position={[-5.5, 1.5, -1]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[4, 6, 1]}
        />
        <Lightformer
          color={isLight ? "#f5c451" : "#34d399"}
          form="ring"
          intensity={isLight ? 1.3 : 1.8}
          position={[5, 0.8, -2]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={3.5}
        />
      </Environment>

      {/* Balanced three-point studio + botanical rim lighting synced to theme */}
      <ambientLight intensity={isLight ? 1.35 : 1.05} />
      <hemisphereLight
        color={isLight ? "#fffaf5" : "#fff6ee"}
        groundColor={isLight ? "#d9cad2" : "#1b0e22"}
        intensity={isLight ? 1.65 : 1.25}
      />
      <directionalLight
        castShadow
        color={isLight ? "#fffbf2" : "#fff3df"}
        intensity={isLight ? 3.1 : 2.8}
        position={[3.4, 5.2, 5.2]}
      />
      <directionalLight
        color={isLight ? "#d43b76" : "#ec4899"}
        intensity={isLight ? 1.15 : 1.95}
        position={[-4.2, 1.8, -1.6]}
      />
      <directionalLight
        color={isLight ? "#315b4b" : "#34d399"}
        intensity={isLight ? 0.95 : 1.2}
        position={[3.8, -0.4, -2.5]}
      />
      <pointLight
        color="#f5c451"
        distance={8}
        intensity={isLight ? 1.45 : 2.3 + networkProgress * 0.8}
        position={[0, 0.35, -0.8]}
      />

      <CameraRig
        autoRotate={autoRotate}
        networkProgress={networkProgress}
        preset={cameraPreset}
        reducedMotion={reducedMotion}
        resetToken={resetToken}
      />

      <group ref={composition}>
        <group
          position={[0, 0.14, -1.22]}
          rotation={[0.06, -0.06, -0.06]}
          scale={0.74}
        >
          <ProceduralChrysanthemum
            networkProgress={networkProgress}
            quality={quality}
            reducedMotion={reducedMotion}
          />
        </group>

        <JehadurRE
          animate={!reducedMotion}
          pose={pose}
          position={[0, -1.9, 0.08]}
          rotation={[0, -0.14, 0]}
          scale={1.86}
        />

        <StagePedestal
          networkProgress={networkProgress}
          reducedMotion={reducedMotion}
          theme={theme}
        />

        {!reducedMotion ? (
          <Sparkles
            color={isLight ? "#b87a14" : "#f5c451"}
            count={sparkleCount}
            opacity={isLight ? 0.52 : 0.72}
            position={[0, 0.2, -0.3]}
            scale={[4.8, 3.8, 2.8]}
            size={isLight ? 1.9 : 2.2}
            speed={0.35}
          />
        ) : null}
      </group>

      <ContactShadows
        blur={2.4}
        color={isLight ? "#4d3847" : "#0a040e"}
        far={4}
        opacity={isLight ? 0.34 : 0.52}
        position={[0, -1.88, 0]}
        scale={6}
      />
    </>
  );
}
