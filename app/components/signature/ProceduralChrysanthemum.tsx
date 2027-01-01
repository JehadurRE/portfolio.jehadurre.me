import { useLayoutEffect, useMemo, useRef } from "react";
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
};

const petalColors = ["#e15a8d", "#d43b76", "#941d4d"] as const;
const pollenColor = new THREE.Color("#e4ac35");
const graphNodeColor = new THREE.Color("#315b4b");

export function ProceduralChrysanthemum({
  networkProgress = 0,
  quality,
}: ProceduralChrysanthemumProps) {
  const petalMesh = useRef<THREE.InstancedMesh>(null);
  const pollenMesh = useRef<THREE.InstancedMesh>(null);
  const graphMesh = useRef<THREE.InstancedMesh>(null);
  const petalGeometry = useMemo(() => createPetalGeometry(), []);
  const petals = useMemo(() => createPetalLayout(quality), [quality]);
  const pollen = useMemo(() => createPollenLayout(quality), [quality]);
  const graph = useMemo(() => createGraphLayout(petals, quality), [petals, quality]);
  const clampedProgress = Math.min(1, Math.max(0, networkProgress));
  const transitionProgress = clampedProgress * clampedProgress * (3 - 2 * clampedProgress);
  const bloomOpacity = 1 - transitionProgress * 0.68;
  const bloomScale = 1 - transitionProgress * 0.12;
  const graphOpacity = transitionProgress * 0.76;
  const graphScale = 0.82 + transitionProgress * 0.18;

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
      scale.setScalar(index === 0 ? 1.35 : 0.82 + (index % 3) * 0.12);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, index === 0 ? pollenColor : graphNodeColor);
    });

    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [graph]);

  return (
    <group>
      <group scale={bloomScale}>
        <instancedMesh
          args={[undefined, undefined, petals.length]}
          frustumCulled={false}
          ref={petalMesh}
        >
          <primitive attach="geometry" object={petalGeometry} />
          <meshStandardMaterial
            depthWrite={bloomOpacity > 0.6}
            metalness={0.04}
            opacity={bloomOpacity}
            roughness={0.74}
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
          <icosahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            opacity={0.92 - transitionProgress * 0.34}
            roughness={0.62}
            transparent
          />
        </instancedMesh>
      </group>

      <group scale={graphScale}>
        <lineSegments geometry={graphGeometry}>
          <lineBasicMaterial color="#315b4b" opacity={graphOpacity} transparent />
        </lineSegments>
        <instancedMesh
          args={[undefined, undefined, graph.nodes.length]}
          frustumCulled={false}
          ref={graphMesh}
        >
          <icosahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            opacity={graphOpacity}
            roughness={0.7}
            transparent
          />
        </instancedMesh>
      </group>
    </group>
  );
}
