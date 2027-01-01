import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createGraphLayout,
  createPetalLayout,
  createPollenLayout,
  type SignatureQuality,
} from "./chrysanthemum-layout";
import { createPetalGeometry } from "./petal-geometry";

type ProceduralChrysanthemumProps = {
  networkProgress?: number;
  quality: SignatureQuality;
  reducedMotion?: boolean;
};

const petalColors = ["#f472b6", "#e14b86", "#9d174d"] as const;
const pollenColor = new THREE.Color("#f5c451");
const graphNodeColor = new THREE.Color("#5eead4");

export function ProceduralChrysanthemum({
  networkProgress = 0,
  quality,
  reducedMotion = false,
}: ProceduralChrysanthemumProps) {
  const bloomGroup = useRef<THREE.Group>(null);
  const graphGroup = useRef<THREE.Group>(null);
  const haloRing = useRef<THREE.Mesh>(null);
  const outerRing = useRef<THREE.Mesh>(null);
  const petalMesh = useRef<THREE.InstancedMesh>(null);
  const pollenMesh = useRef<THREE.InstancedMesh>(null);
  const graphMesh = useRef<THREE.InstancedMesh>(null);

  const petalGeometry = useMemo(() => createPetalGeometry(), []);
  const petals = useMemo(() => createPetalLayout(quality), [quality]);
  const pollen = useMemo(() => createPollenLayout(quality), [quality]);
  const graph = useMemo(() => createGraphLayout(petals, quality), [petals, quality]);

  const clampedProgress = Math.min(1, Math.max(0, networkProgress));
  const transitionProgress =
    clampedProgress * clampedProgress * (3 - 2 * clampedProgress);
  const bloomOpacity = 1 - transitionProgress * 0.62;
  const bloomScale = 1 + transitionProgress * 0.08;
  const graphOpacity = 0.24 + transitionProgress * 0.72;
  const graphScale = 0.88 + transitionProgress * 0.24;

  const graphGeometry = useMemo(() => {
    const points = graph.edges.flatMap(([from, to]) => [
      new THREE.Vector3(...graph.nodes[from]),
      new THREE.Vector3(...graph.nodes[to]),
    ]);

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [graph]);

  useLayoutEffect(() => {
    const mesh = petalMesh.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();

    petals.forEach((petal, index) => {
      position.set(...petal.position);
      euler.set(...petal.rotation, "ZYX");
      quaternion.setFromEuler(euler);
      scale.set(...petal.scale);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, new THREE.Color(petalColors[petal.ring]));
    });

    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [petals]);

  useLayoutEffect(() => {
    const mesh = pollenMesh.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();

    pollen.forEach((grain, index) => {
      position.set(...grain.position);
      scale.setScalar(grain.scale);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, pollenColor);
    });

    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [pollen]);

  useLayoutEffect(() => {
    const mesh = graphMesh.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();

    graph.nodes.forEach((node, index) => {
      position.set(...node);
      scale.setScalar(index === 0 ? 1.45 : 0.9 + (index % 3) * 0.16);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, index === 0 ? pollenColor : graphNodeColor);
    });

    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [graph]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const elapsed = clock.getElapsedTime();

    if (bloomGroup.current) {
      bloomGroup.current.rotation.z = elapsed * 0.055;
      const breathe = 1 + Math.sin(elapsed * 0.9) * 0.025;
      bloomGroup.current.scale.setScalar(bloomScale * breathe);
    }

    if (graphGroup.current) {
      graphGroup.current.rotation.z = -elapsed * (0.04 + transitionProgress * 0.09);
      graphGroup.current.scale.setScalar(
        graphScale + Math.cos(elapsed * 1.1) * 0.02,
      );
    }

    if (haloRing.current) {
      haloRing.current.rotation.z = elapsed * 0.18;
      haloRing.current.rotation.x = Math.sin(elapsed * 0.45) * 0.14;
    }

    if (outerRing.current) {
      outerRing.current.rotation.z = -elapsed * 0.11;
      outerRing.current.rotation.y = Math.cos(elapsed * 0.35) * 0.18;
    }
  });

  return (
    <group>
      {/* Luminous botanical chrysanthemum core */}
      <group ref={bloomGroup} scale={bloomScale}>
        <instancedMesh
          args={[undefined, undefined, petals.length]}
          frustumCulled={false}
          ref={petalMesh}
        >
          <primitive attach="geometry" object={petalGeometry} />
          <meshStandardMaterial
            depthWrite={bloomOpacity > 0.55}
            emissive="#64103a"
            emissiveIntensity={0.34 + (1 - transitionProgress) * 0.2}
            metalness={0.18}
            opacity={bloomOpacity}
            roughness={0.38}
            side={THREE.DoubleSide}
            transparent
            vertexColors
          />
        </instancedMesh>

        <instancedMesh
          args={[undefined, undefined, pollen.length]}
          frustumCulled={false}
          ref={pollenMesh}
        >
          <icosahedronGeometry args={[0.075, 1]} />
          <meshStandardMaterial
            emissive="#eab338"
            emissiveIntensity={0.55}
            metalness={0.35}
            opacity={0.95 - transitionProgress * 0.25}
            roughness={0.28}
            transparent
          />
        </instancedMesh>
      </group>

      {/* Software-network constellation & orbital rings */}
      <group ref={graphGroup} scale={graphScale}>
        <lineSegments geometry={graphGeometry}>
          <lineBasicMaterial
            color="#5eead4"
            opacity={graphOpacity * 0.85}
            transparent
          />
        </lineSegments>
        <instancedMesh
          args={[undefined, undefined, graph.nodes.length]}
          frustumCulled={false}
          ref={graphMesh}
        >
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial
            emissive="#34d399"
            emissiveIntensity={0.5 + transitionProgress * 0.4}
            metalness={0.4}
            opacity={graphOpacity}
            roughness={0.25}
            transparent
          />
        </instancedMesh>
      </group>

      {/* Architectural astrolabe halo rings */}
      <mesh position={[0, 0, -0.25]} ref={haloRing}>
        <torusGeometry args={[2.58, 0.014, 12, 96]} />
        <meshStandardMaterial
          color="#eab338"
          emissive="#eab338"
          emissiveIntensity={0.55}
          metalness={0.7}
          opacity={0.52 + transitionProgress * 0.35}
          roughness={0.25}
          transparent
        />
      </mesh>

      <mesh position={[0, 0, -0.45]} ref={outerRing}>
        <torusGeometry args={[3.15, 0.01, 10, 96]} />
        <meshStandardMaterial
          color="#e14b86"
          emissive="#d43b76"
          emissiveIntensity={0.4}
          metalness={0.55}
          opacity={0.34 + transitionProgress * 0.3}
          roughness={0.3}
          transparent
        />
      </mesh>
    </group>
  );
}
