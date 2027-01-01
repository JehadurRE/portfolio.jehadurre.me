import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useAnimations, useFBX, useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import type { GLTF } from "three-stdlib";
import { siteUrl } from "@/lib/site-url";

export type AvatarPose = "idle" | "typing" | "floating";

type GLTFResult = GLTF & {
  nodes: {
    EyeLeft: THREE.SkinnedMesh;
    EyeRight: THREE.SkinnedMesh;
    Wolf3D_Head: THREE.SkinnedMesh;
    Wolf3D_Teeth: THREE.SkinnedMesh;
    Wolf3D_Hair: THREE.SkinnedMesh;
    Wolf3D_Beard: THREE.SkinnedMesh;
    Wolf3D_Outfit_Top: THREE.SkinnedMesh;
    Wolf3D_Outfit_Bottom: THREE.SkinnedMesh;
    Wolf3D_Outfit_Footwear: THREE.SkinnedMesh;
    Wolf3D_Body: THREE.SkinnedMesh;
    Hips: THREE.Bone;
  };
  materials: {
    Wolf3D_Eye: THREE.MeshStandardMaterial;
    Wolf3D_Skin: THREE.MeshStandardMaterial;
    Wolf3D_Teeth: THREE.MeshStandardMaterial;
    Wolf3D_Hair: THREE.MeshStandardMaterial;
    Wolf3D_Beard: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Top: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Bottom: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Footwear: THREE.MeshStandardMaterial;
    Wolf3D_Body: THREE.MeshPhysicalMaterial;
  };
};

type JehadurREProps = ThreeElements["group"] & {
  animate?: boolean;
  pose?: AvatarPose;
};

export const AVATAR_ASSETS = {
  model: siteUrl("/model/JehadurRE.glb"),
  animation: siteUrl("/animations/Idle.fbx"),
  onDemandAnimations: {
    typing: siteUrl("/animations/Typing.fbx"),
    floating: siteUrl("/animations/Falling Idle.fbx"),
  },
} as const;

function sanitizeClip(source: THREE.AnimationClip, name: string): THREE.AnimationClip {
  const animation = source.clone();
  animation.name = name;
  // The Meshopt-optimized avatar omits armature/leaf bones; strip unused tracks.
  animation.tracks = animation.tracks.filter(
    (track) => !/^Armature\.|_end\./u.test(track.name),
  );
  return animation;
}

function OnDemandPoseDriver({
  animate,
  assetUrl,
  clipName,
  targetRef,
}: {
  animate: boolean;
  assetUrl: string;
  clipName: string;
  targetRef: React.RefObject<THREE.Group | null>;
}) {
  const fbx = useFBX(assetUrl);
  const animations = useMemo(
    () => (fbx.animations[0] ? [sanitizeClip(fbx.animations[0], clipName)] : []),
    [clipName, fbx],
  );
  const { actions } = useAnimations(animations, targetRef);

  useEffect(() => {
    const action = actions[clipName];
    if (!animate || !action) return;

    action.reset().fadeIn(0.28).play();
    return () => {
      action.fadeOut(0.2);
      action.stop();
    };
  }, [actions, animate, clipName]);

  return null;
}

/**
 * Production avatar used by the Signature Experience.
 * Only Idle.fbx is loaded on initial render; alternate poses fetch strictly on demand.
 */
export function JehadurRE({
  animate = true,
  pose = "idle",
  ...groupProps
}: JehadurREProps) {
  const group = useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF(AVATAR_ASSETS.model) as unknown as GLTFResult;
  const idleSource = useFBX(AVATAR_ASSETS.animation).animations[0];
  const animations = useMemo(
    () => [sanitizeClip(idleSource, "Idle")],
    [idleSource],
  );
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const action = actions.Idle;
    if (!animate || !action || pose !== "idle") return;

    // Immediate play avoids flashing a T-pose on first frame.
    action.reset().play();

    return () => {
      action.stop();
    };
  }, [actions, animate, pose]);

  const onDemandUrl =
    pose === "typing"
      ? AVATAR_ASSETS.onDemandAnimations.typing
      : pose === "floating"
        ? AVATAR_ASSETS.onDemandAnimations.floating
        : null;

  return (
    <group {...groupProps} ref={group} dispose={null}>
      {onDemandUrl ? (
        <Suspense fallback={null}>
          <OnDemandPoseDriver
            animate={animate}
            assetUrl={onDemandUrl}
            clipName={pose}
            targetRef={group}
          />
        </Suspense>
      ) : null}

      <primitive object={nodes.Hips} />
      <skinnedMesh
        castShadow
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
        frustumCulled={false}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        name="Wolf3D_Beard"
        geometry={nodes.Wolf3D_Beard.geometry}
        material={materials.Wolf3D_Beard}
        skeleton={nodes.Wolf3D_Beard.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Beard.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Beard.morphTargetInfluences}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
        frustumCulled={false}
      />
      <skinnedMesh
        castShadow
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
        frustumCulled={false}
      />
    </group>
  );
}
