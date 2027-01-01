import {
  existsSync,
  readFileSync,
  statSync,
} from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceAvatarPath = resolve("model/JehadurRE.glb");
const publicAvatarPath = resolve("public/model/JehadurRE.glb");
const loaderSource = readFileSync(
  resolve("app/components/signature/SignatureExperienceLoader.tsx"),
  "utf8",
);
const homeSource = readFileSync(resolve("app/components/HomeNarrative.tsx"), "utf8");
const avatarComponentSource = readFileSync(resolve("app/model/JehadurRE.tsx"), "utf8");

describe("Signature Experience delivery assets", () => {
  /** Validates: Requirement 7.7 */
  it("ships a Meshopt-compressed avatar less than half the source size", () => {
    const sourceBytes = statSync(sourceAvatarPath).size;
    const publicBytes = statSync(publicAvatarPath).size;
    const publicAvatar = readFileSync(publicAvatarPath);

    expect(sourceBytes).toBe(1_027_904);
    expect(publicBytes).toBeLessThan(sourceBytes * 0.5);
    expect(publicAvatar.includes(Buffer.from("EXT_meshopt_compression"))).toBe(true);
    expect(publicAvatar.includes(Buffer.from("KHR_mesh_quantization"))).toBe(true);
  });

  /** Validates: Requirements 7.1, 7.2 */
  it("keeps Three.js behind a browser-scheduled dynamic import", () => {
    expect(homeSource).toContain("SignatureExperienceLoader");
    expect(homeSource).not.toContain('from "./signature/SignatureExperience"');
    expect(loaderSource).toContain('import("./SignatureExperience")');
    expect(loaderSource).not.toContain('from "@react-three/fiber"');
    expect(loaderSource).not.toContain('from "three"');
  });

  /** Validates: Requirements 7.2, 7.5, 7.7 */
  it("publishes only the approved FBX and starts no asset preload at module evaluation", () => {
    expect(existsSync(resolve("public/animations/Idle.fbx"))).toBe(true);
    expect(existsSync(resolve("public/animations/Typing.fbx"))).toBe(false);
    expect(existsSync(resolve("public/animations/Falling Idle.fbx"))).toBe(false);
    expect(existsSync(resolve("model/animations/Typing.fbx"))).toBe(true);
    expect(existsSync(resolve("model/animations/Falling Idle.fbx"))).toBe(true);

    expect(avatarComponentSource).toContain('/animations/Idle.fbx');
    expect(avatarComponentSource).not.toContain('/animations/Typing.fbx');
    expect(avatarComponentSource).not.toContain('/animations/Falling Idle.fbx');
    expect(avatarComponentSource).not.toMatch(/use(?:GLTF|FBX)\.preload/);
  });
});
