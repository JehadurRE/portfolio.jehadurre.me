import { useEffect, useRef } from "react";
import * as THREE from "three";
import { JehadurRE } from "@/app/model/JehadurRE";
import { ProceduralChrysanthemum } from "./ProceduralChrysanthemum";
import {
  clampParallax,
  type SignatureQuality,
  type Vector3Tuple,
} from "./chrysanthemum-layout";

export type SignatureSceneProps = {
  networkProgress?: number;
  onReady?: () => void;
  parallax?: Vector3Tuple;
  quality: SignatureQuality;
  reducedMotion: boolean;
};

export function SignatureScene({
  networkProgress = 0,
  onReady,
  parallax = [0, 0, 0],
  quality,
  reducedMotion,
}: SignatureSceneProps) {
  const composition = useRef<THREE.Group>(null);
  const boundedParallax = clampParallax(parallax);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <>
      <ambientLight intensity={1.35} />
      <hemisphereLight color="#f6f1ec" groundColor="#160d18" intensity={1.55} />
      <directionalLight color="#fff4e2" intensity={2.8} position={[3.5, 5, 5]} />
      <directionalLight color="#d43b76" intensity={1.4} position={[-4, 1, 2]} />

      <group
        ref={composition}
        rotation={[
          boundedParallax[1] * -0.045,
          boundedParallax[0] * 0.075,
          boundedParallax[0] * -0.012,
        ]}
      >
        <group
          position={[0, 0.22, -1.15]}
          rotation={[0.08, -0.08, -0.08]}
          scale={0.7}
        >
          <ProceduralChrysanthemum
            networkProgress={networkProgress}
            quality={quality}
          />
        </group>

        <JehadurRE
          animate={!reducedMotion}
          position={[0, -1.89, 0.08]}
          rotation={[0, -0.14, 0]}
          scale={2.02}
        />
      </group>
    </>
  );
}
