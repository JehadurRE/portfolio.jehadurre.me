import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createResumePdf } from "@/scripts/generate-resume";

const resumePath = resolve("public/resume.pdf");

describe("verified resume asset", () => {
  it("generates a deterministic PDF from supported public facts", () => {
    const generated = createResumePdf();
    const checkedIn = readFileSync(resumePath);
    const text = generated.toString("ascii");

    expect(generated.subarray(0, 8).toString("ascii")).toBe("%PDF-1.4");
    expect(generated).toEqual(checkedIn);
    expect(text).toContain("Jehadur Rahman Emran");
    expect(text).toContain("doi.org/10.1201/9781003485803-11");
    expect(text).toContain("FE2023APR00005");
    expect(text).toContain("Google Cloud Skill Badges");
    expect(text).toContain("Ahsanullah University of Science and Technology");
    expect(text).toContain("On-site / Hybrid / Remote");
    expect(text.toLowerCase()).not.toContain("multi-cloud technical certifications");
  });
});
