import { describe, expect, it } from "vitest";
import { contentRepository } from "@/content";

const requiredCaseStudies = [
  "bijoy2unicode",
  "rattle-mermaid",
  "bangla-normalize",
  "onnesha-assist",
];

const requiredSocialPlatforms = [
  "email",
  "github",
  "linkedin",
  "google-scholar",
  "researchgate",
];

describe("initial content repository", () => {
  it("positions the profile with current public facts and direct contact paths", () => {
    const profile = contentRepository.profileFacts[0];

    expect(profile).toMatchObject({
      name: "Jehadur Rahman Emran",
      company: "Cloud Connect AI",
      location: "Dhaka, Bangladesh",
      resumePath: "/resume.pdf",
    });
    expect(profile?.headline).toContain("Bangla and Unicode");
    expect(profile?.headline).toContain("developer infrastructure");
    expect(profile?.headline).toContain("full-stack");
    expect(profile?.headline).toContain("machine-learning");
    expect(profile?.availability).toContain("Open to collaboration");
    expect(profile?.remoteAvailability).toContain("Remote");
    expect(profile?.opportunityStatus).toContain("Open to Work");
    expect(profile?.contactStatement).toContain("language, tooling, or research problem");

    const platforms = new Set(contentRepository.socialLinks.map(({ platform }) => platform));
    requiredSocialPlatforms.forEach((platform) => expect(platforms).toContain(platform));
  });

  it("separates original authored projects from public forks", () => {
    expect(contentRepository.authoredProjects).not.toHaveLength(0);
    expect(contentRepository.authoredProjects.every(({ authorship }) => authorship === "authored")).toBe(true);
    expect(contentRepository.contributions.every(({ authorship }) => authorship === "contribution")).toBe(true);
    expect(contentRepository.contributions.every(({ repositoryType }) => repositoryType === "fork")).toBe(true);
  });

  it("provides the four required complete, evidence-linked Case Studies", () => {
    expect(contentRepository.caseStudies.map(({ slug }) => slug)).toEqual(requiredCaseStudies);

    for (const caseStudy of contentRepository.caseStudies) {
      expect(caseStudy.constraints.length).toBeGreaterThan(0);
      expect(caseStudy.decisions.length).toBeGreaterThan(0);
      expect(caseStudy.implementation.length).toBeGreaterThan(0);
      expect(caseStudy.evidence.length).toBeGreaterThan(0);
      expect(caseStudy.outcomes.length).toBeGreaterThan(0);
      expect(caseStudy.outcomes.every(({ evidence }) => evidence.url.startsWith("https://"))).toBe(true);
    }
  });

  it("labels research status and omits unverified venues", () => {
    const published = contentRepository.researchOutputs.filter(({ status }) => status === "published");
    const unpublished = contentRepository.researchOutputs.filter(({ status }) => status !== "published");

    expect(published).toHaveLength(1);
    expect(published[0]).toMatchObject({
      year: 2026,
      outputType: "Book chapter",
      venue: "Visual Sensing and Ubiquitous Computing",
      publicationDate: "2026-03-27",
    });
    expect(unpublished).not.toHaveLength(0);
    expect(unpublished.every(({ venue }) => venue === undefined)).toBe(true);
    expect(unpublished.every(({ summary }) => summary.includes("No publication venue is publicly verified"))).toBe(true);
  });

  it("publishes only credentials with a verification link and mirrors them in the journey", () => {
    const journeyCredentials = contentRepository.journeyEntries.filter(
      ({ kind }) => kind === "credential",
    );

    expect(contentRepository.credentials.length).toBeGreaterThanOrEqual(25);
    expect(
      contentRepository.credentials.filter(({ source }) => source === "credly").length,
    ).toBeGreaterThanOrEqual(14);
    expect(contentRepository.credentials.every(({ verification }) => verification)).toBe(true);
    expect(journeyCredentials.map(({ slug }) => slug)).toEqual(
      contentRepository.credentials.map(({ slug }) => slug),
    );
    expect(
      contentRepository.journeyEntries.filter(({ kind }) => kind === "experience").length,
    ).toBeGreaterThan(0);
    expect(
      contentRepository.journeyEntries.filter(({ kind }) => kind === "education").length,
    ).toBeGreaterThan(0);
  });

  it("links every published writing entry and journey claim to public evidence", () => {
    expect(contentRepository.writing.every((entry) => entry.status === "published" && entry.evidence.length > 0)).toBe(true);
    expect(contentRepository.journeyEntries.every(({ evidence }) => (evidence?.length ?? 0) > 0)).toBe(true);
  });
});
