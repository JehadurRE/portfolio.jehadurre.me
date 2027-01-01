import { useEffect, useRef } from "react";
import { ContactShadows, OrbitControls, Sparkles } from "@react-three/drei";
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
  preset,
  reducedMotion,
  resetToken,
}: {
  autoRotate: boolean;
  preset: CameraPreset;
  reducedMotion: boolean;
  resetToken: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const userInteracting = useRef(false);
  const transitionActive = useRef(true);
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

    if (transitionActive.current && !userInteracting.current) {
      const alpha = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 5.2);
      camera.position.lerp(targetPosition.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(targetPosition.current) < 0.02 &&
        controls.target.distanceTo(targetLookAt.current) < 0.02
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

function StagePedestal({ reducedMotion }: { reducedMotion: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion || !ringRef.current) return;
    ringRef.current.rotation.z = clock.getElapsedTime() * 0.22;
  });

  return (
    <group position={[0, -1.9, 0.04]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.38, 48]} />
        <meshStandardMaterial
          color="#1e1226"
          metalness={0.55}
          opacity={0.78}
          roughness={0.35}
          transparent
        />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.28, 1.36, 64]} />
        <meshStandardMaterial
          color="#eab338"
          emissive="#eab338"
          emissiveIntensity={0.65}
          metalness={0.8}
          opacity={0.75}
          roughness={0.2}
          side={THREE.DoubleSide}
          transparent
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[1.54, 1.57, 64]} />
        <meshStandardMaterial
          color="#e14b86"
          emissive="#e14b86"
          emissiveIntensity={0.5}
          opacity={0.45}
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
}: SignatureSceneProps) {
  const composition = useRef<THREE.Group>(null);
  const boundedParallax = clampParallax(parallax);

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

  const sparkleCount = quality === "low" ? 16 : quality === "medium" ? 32 : 48;

  return (
    <>
      {/* Balanced three-point studio + botanical rim lighting */}
      <ambientLight intensity={1.15} />
      <hemisphereLight color="#fff6ee" groundColor="#1b0e22" intensity={1.35} />
      <directionalLight
        castShadow
        color="#fff3df"
        intensity={2.9}
        position={[3.4, 5.2, 5.2]}
      />
      <directionalLight color="#ec4899" intensity={1.9} position={[-4.2, 1.8, -1.6]} />
      <directionalLight color="#34d399" intensity={1.15} position={[3.8, -0.4, -2.5]} />
      <pointLight
        color="#f5c451"
        distance={8}
        intensity={2.4}
        position={[0, 0.35, -0.8]}
      />

      <CameraRig
        autoRotate={autoRotate}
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

        <StagePedestal reducedMotion={reducedMotion} />

        {!reducedMotion ? (
          <Sparkles
            color="#f5c451"
            count={sparkleCount}
            opacity={0.72}
            position={[0, 0.2, -0.3]}
            scale={[4.8, 3.8, 2.8]}
            size={2.2}
            speed={0.35}
          />
        ) : null}
      </group>

      <ContactShadows
        blur={2.4}
        far={4}
        opacity={0.5}
        position={[0, -1.88, 0]}
        scale={6}
      />
    </>
  );
}
