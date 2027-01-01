import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { SiteShell } from "@/app/components/site-shell/SiteShell";
import { contentRepository } from "@/content";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

function renderStaticDocument(): Document {
  const html = renderToStaticMarkup(
    <SiteShell
      navigation={contentRepository.navigation}
      profile={contentRepository.profileFacts[0]}
      socialLinks={contentRepository.socialLinks}
    >
      <Home />
    </SiteShell>,
  );

  return new DOMParser().parseFromString(html, "text/html");
}

function linkDestinations(document: Document): Set<string> {
  return new Set(
    [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map(
      (link) => link.getAttribute("href") ?? "",
    ),
  );
}

describe("pre-hydration static baseline", () => {
  /** Validates: Requirements 5.1, 6.8, 11.3 */
  it("renders the primary narrative, projects, research, and direct actions as HTML", () => {
    const document = renderStaticDocument();
    const text = document.body.textContent ?? "";

    expect(document.querySelector("main#main-content")).not.toBeNull();
    expect(document.querySelector("h1")?.textContent).toContain(
      "Software for language, tools, and useful systems.",
    );

    for (const project of contentRepository.authoredProjects.filter(({ featured }) => featured)) {
      expect(text).toContain(project.title);
    }
    for (const output of contentRepository.researchOutputs) {
      expect(text).toContain(output.title);
    }

    const destinations = linkDestinations(document);
    expect(destinations.has("/work")).toBe(true);
    expect(destinations.has("/research")).toBe(true);
    expect(destinations.has("/#journey")).toBe(true);
    expect(destinations.has("/writing")).toBe(true);
    expect(destinations.has("/#contact")).toBe(true);
    expect(destinations.has(contentRepository.profileFacts[0].resumePath)).toBe(true);

    const emailLink = document.querySelector<HTMLAnchorElement>(
      `a[href="mailto:${contentRepository.profileFacts[0].email}"]`,
    );
    expect(emailLink).not.toBeNull();

    const profile = contentRepository.profileFacts[0];
    expect(text).toContain(profile.location);
    expect(text).toContain(profile.remoteAvailability);
    expect(text).toContain(profile.opportunityStatus);

    const contact = document.querySelector<HTMLElement>('[aria-labelledby="contact-title"]');
    expect(contact).not.toBeNull();

    for (const platform of ["github", "linkedin", "google-scholar", "researchgate"] as const) {
      const source = contentRepository.socialLinks.find((link) => link.platform === platform);
      const link = contact?.querySelector<HTMLAnchorElement>(`a[href="${source?.url}"]`);
      expect(source).toBeDefined();
      expect(link).not.toBeNull();
      expect(link?.textContent).toContain("Opens in a new tab");
    }

    const resume = contact?.querySelector<HTMLAnchorElement>(
      `a[download][href="${profile.resumePath}"]`,
    );
    expect(resume).not.toBeNull();
    expect(document.querySelector("canvas")).toBeNull();
  });

  /** Validates: Requirements 6.1, 6.8 */
  it("includes labelled navigation and color-mode controls before hydration", () => {
    const document = renderStaticDocument();

    expect(document.querySelector('nav[aria-label="Primary"]')).not.toBeNull();
    expect(document.querySelector('nav[aria-label="Footer"]')).not.toBeNull();
    expect(document.querySelector('fieldset.theme-controller legend')?.textContent).toBe(
      "Color mode",
    );

    const themeButtons = [...document.querySelectorAll<HTMLButtonElement>(".theme-controller button")];
    expect(themeButtons.map(({ textContent }) => textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
    expect(themeButtons.at(-1)?.getAttribute("aria-pressed")).toBe("true");
  });
});
