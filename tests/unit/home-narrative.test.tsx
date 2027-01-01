import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomeNarrative from "@/app/components/HomeNarrative";
import { contentRepository } from "@/content";

describe("HTML-first home-page narrative", () => {
  it("renders the required narrative boundaries in order", () => {
    const { container } = render(<HomeNarrative />);
    const sectionOrder = [...container.querySelectorAll("[data-narrative-section]")].map(
      (section) => section.getAttribute("data-narrative-section"),
    );

    expect(sectionOrder).toEqual([
      "introduction",
      "selected-work",
      "capabilities",
      "research",
      "journey",
      "writing",
      "contact",
    ]);
    expect(screen.getByRole("heading", { name: "Credentials" })).toBeInTheDocument();
  });

  it("puts professional positioning, availability, and three primary actions in the hero", () => {
    render(<HomeNarrative />);
    const hero = screen.getByRole("heading", {
      name: "Software for language, tools, and useful systems.",
    }).closest("section");

    expect(hero).not.toBeNull();
    const heroQueries = within(hero as HTMLElement);
    expect(heroQueries.getByText(contentRepository.profileFacts[0].headline)).toBeInTheDocument();
    expect(heroQueries.getByText(contentRepository.profileFacts[0].availability)).toBeInTheDocument();

    const actions = heroQueries.getByRole("navigation", { name: "Primary actions" });
    expect(within(actions).getAllByRole("link")).toHaveLength(3);
    expect(within(actions).getByRole("link", { name: "View selected work" })).toHaveAttribute(
      "href",
      "#selected-work",
    );
    expect(within(actions).getByRole("link", { name: "Download résumé" })).toHaveAttribute(
      "href",
      "/resume.pdf",
    );
    expect(within(actions).getByRole("link", { name: "Start a conversation" })).toHaveAttribute(
      "href",
      "#contact",
    );
  });

  it("keeps core content in static semantic HTML rather than a canvas", () => {
    const { container } = render(<HomeNarrative />);

    for (const project of contentRepository.authoredProjects.filter(({ featured }) => featured)) {
      expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    }

    for (const output of contentRepository.researchOutputs) {
      expect(screen.getByRole("heading", { name: output.title })).toBeInTheDocument();
    }

    expect(
      screen.getByRole("link", { name: /emran\.jehadur@gmail\.com/u }),
    ).toHaveAttribute("href", "mailto:emran.jehadur@gmail.com");
    expect(container.querySelector("canvas")).toBeNull();
  });

  /** Validates: Requirements 8.1, 8.2, 8.7, 6.8 */
  it("renders every direct contact path and explicit availability fact in HTML", () => {
    render(<HomeNarrative />);
    const profile = contentRepository.profileFacts[0];
    const contact = screen.getByRole("heading", { name: profile.contactStatement }).closest("section");

    expect(contact).not.toBeNull();
    const contactQueries = within(contact as HTMLElement);
    expect(contactQueries.getByText(profile.location)).toBeInTheDocument();
    expect(contactQueries.getByText(profile.remoteAvailability)).toBeInTheDocument();
    expect(contactQueries.getByText(profile.opportunityStatus)).toBeInTheDocument();

    const expectedPlatforms = ["github", "linkedin", "google-scholar", "researchgate"];
    for (const platform of expectedPlatforms) {
      const source = contentRepository.socialLinks.find((link) => link.platform === platform);
      expect(source).toBeDefined();

      const link = contactQueries.getByRole("link", {
        name: new RegExp(`${source?.label}.*opens in a new tab`, "iu"),
      });
      expect(link).toHaveAttribute("href", source?.url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    }

    expect(contactQueries.getByRole("link", { name: /résumé.*pdf download/iu })).toHaveAttribute(
      "href",
      profile.resumePath,
    );
    expect(contactQueries.getByRole("link", { name: /résumé.*pdf download/iu })).toHaveAttribute(
      "download",
    );
  });
});
