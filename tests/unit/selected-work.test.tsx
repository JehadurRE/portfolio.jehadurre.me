import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SelectedWorkSection } from "@/app/components/SelectedWork";
import { contentRepository } from "@/content";
import { analyticsAdapter, engagementEvents } from "@/lib/analytics";

describe("selected work", () => {
  it("renders four complete, evidence-linked editorial Case Study previews", () => {
    render(<SelectedWorkSection />);

    const previews = screen.getAllByRole("article");
    expect(previews).toHaveLength(4);

    for (const caseStudy of contentRepository.caseStudies) {
      const project = contentRepository.authoredProjects.find(
        ({ slug }) => slug === caseStudy.projectSlug,
      );
      expect(project).toBeDefined();

      const preview = document.getElementById(`project-${caseStudy.projectSlug}`);
      expect(preview).not.toBeNull();
      const scoped = within(preview as HTMLElement);

      expect(scoped.getByRole("heading", { name: project?.title })).toBeVisible();
      expect(scoped.getByRole("heading", { name: "Problem" })).toBeVisible();
      expect(scoped.getByRole("heading", { name: "Role" })).toBeVisible();
      expect(scoped.getByRole("heading", { name: "Key decision" })).toBeVisible();
      expect(scoped.getByRole("heading", { name: "Technology" })).toBeVisible();
      expect(scoped.getByRole("heading", { name: "Evidence links" })).toBeVisible();
      expect(scoped.getByText("Authored work")).toBeVisible();
      expect(
        scoped.getByText(
          `Maturity: ${project?.maturity === "work-in-progress" ? "Work in progress" : "Stable"}`,
        ),
      ).toBeVisible();

      for (const evidence of caseStudy.evidence) {
        expect(scoped.getByRole("link", { name: new RegExp(evidence.label, "u") })).toHaveAttribute(
          "href",
          evidence.url,
        );
      }
    }
  });

  it("keeps forks and experiments visibly separate from authored Case Studies", () => {
    render(<SelectedWorkSection />);

    expect(
      screen.getByRole("heading", {
        name: "Authored work and community contributions stay separate.",
      }),
    ).toBeVisible();

    for (const contribution of contentRepository.contributions) {
      expect(screen.getByText(contribution.title)).toBeVisible();
    }
    expect(
      screen.getAllByText("Contribution · Fork · Experimental"),
    ).toHaveLength(contentRepository.contributions.length);
  });

  it("routes repository engagement through the no-op adapter using an allowed event", () => {
    const track = vi.spyOn(analyticsAdapter, "track");
    render(<SelectedWorkSection />);

    const repositoryLink = screen.getAllByRole("link", {
      name: /source|repository/iu,
    })[0];
    fireEvent.click(repositoryLink);

    expect(engagementEvents).toContain("open_repository");
    expect(track).toHaveBeenCalledWith("open_repository", {
      projectSlug: contentRepository.caseStudies[0].projectSlug,
    });
  });
});
