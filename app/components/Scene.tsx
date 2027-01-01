"use client";

import { SignatureExperience } from "./signature/SignatureExperience";

/** Backwards-compatible entry point for the production signature experience. */
export default function Scene() {
  return <SignatureExperience quality="medium" reducedMotion={false} />;
}
