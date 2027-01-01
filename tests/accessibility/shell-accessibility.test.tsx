import { act } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomeNarrative from "@/app/components/HomeNarrative";
import { SiteShell } from "@/app/components/site-shell/SiteShell";
import { contentRepository } from "@/content";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

function installMatchMedia() {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      media: "(prefers-color-scheme: dark)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function renderApplicationShell() {
  return render(
    <SiteShell
      navigation={contentRepository.navigation}
      profile={contentRepository.profileFacts[0]}
      socialLinks={contentRepository.socialLinks}
    >
      <HomeNarrative />
    </SiteShell>,
  );
}

async function runAxe(container: HTMLElement) {
  let results: Awaited<ReturnType<typeof axe>> | undefined;
  await act(async () => {
    results = await axe(container);
  });
  if (!results) throw new Error("axe did not return accessibility results");
  return results;
}

beforeEach(() => {
  installMatchMedia();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("application shell accessibility", () => {
  /** Validates: Requirements 5.1, 6.1, 6.3, 6.5 */
  it("provides named landmarks, controls, and a sequential heading hierarchy", async () => {
    const { container } = renderApplicationShell();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary actions" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Footer" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Color mode" })).toBeInTheDocument();

    const headings = [...container.querySelectorAll<HTMLHeadingElement>("h1, h2, h3")];
    expect(headings.filter(({ tagName }) => tagName === "H1")).toHaveLength(1);
    headings.slice(1).forEach((heading, index) => {
      const previousLevel = Number(headings[index].tagName.slice(1));
      const currentLevel = Number(heading.tagName.slice(1));
      expect(currentLevel).toBeLessThanOrEqual(previousLevel + 1);
    });

    for (const control of screen.getAllByRole("link")) {
      expect(control).toHaveAccessibleName();
    }
    for (const control of screen.getAllByRole("button")) {
      expect(control).toHaveAccessibleName();
    }

    expect(container.querySelector("canvas")).toBeNull();
    expect(container.querySelector('[data-testid="alternative-rendering"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );

    const results = await runAxe(container);
    expect(results.violations).toEqual([]);
  });

  /** Validates: Requirements 6.3, 6.4 */
  it("starts keyboard focus at the skip link and moves focus to main content", async () => {
    const user = userEvent.setup();
    renderApplicationShell();

    await user.tab();
    const skipLink = screen.getByRole("link", { name: "Skip to main content" });
    expect(skipLink).toHaveFocus();
    expect(skipLink).toHaveAttribute("href", "#main-content");

    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());

    await user.tab();
    expect(screen.getByRole("link", { name: "View selected work" })).toHaveFocus();

    expect(document.querySelector('[tabindex]:not([tabindex="-1"]):not([tabindex="0"])')).toBeNull();
  });

  /** Validates: Requirements 5.1, 6.1, 6.3 */
  it("keeps the mobile navigation labelled, trapped, dismissible, and axe-clean", async () => {
    const user = userEvent.setup();
    const { container } = renderApplicationShell();

    await user.click(screen.getByRole("button", { name: "Menu" }));
    const dialog = screen.getByRole("dialog", { name: "Explore the portfolio" });
    expect(dialog).toHaveAttribute("aria-modal", "true");

    const dialogLinks = within(dialog).getAllByRole("link");
    expect(dialogLinks.map((link) => link.textContent)).toEqual([
      "Work",
      "Research",
      "Journey",
      "Writing",
      "Contact",
    ]);
    expect(within(dialog).getByRole("button", { name: "Close navigation menu" })).toHaveFocus();

    const results = await runAxe(container);
    expect(results.violations).toEqual([]);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toHaveFocus();
  });

  /** Validates: Requirement 6.6 */
  it("registers 44 CSS-pixel minimum touch targets for primary controls", () => {
    const globalCss = readFileSync(resolve("app/globals.css"), "utf8");
    const narrativeCss = readFileSync(
      resolve("app/components/HomeNarrative.module.css"),
      "utf8",
    );

    expect(globalCss).toContain("--touch-target-min: 2.75rem");
    expect(globalCss).toMatch(/\.site-brand\s*\{[\s\S]*?min-block-size:\s*var\(--touch-target-min\)/u);
    expect(globalCss).toMatch(/\.site-navigation-link\s*\{[\s\S]*?min-block-size:\s*var\(--touch-target-min\)/u);
    expect(globalCss).toMatch(/\.theme-controller__option\s*\{[\s\S]*?min-block-size:\s*var\(--touch-target-min\)/u);
    expect(narrativeCss).toMatch(/\.primaryActions a\s*\{[\s\S]*?min-block-size:\s*var\(--touch-target-min\)/u);
  });
});
