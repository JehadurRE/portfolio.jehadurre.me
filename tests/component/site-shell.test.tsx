import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NavigationItem } from "@/content";
import { DeepLinkFocus } from "@/app/components/site-shell/DeepLinkFocus";
import {
  isNavigationItemCurrent,
  MobileNavigation,
} from "@/app/components/site-shell/Navigation";

const navigationState = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname,
}));

const navigation: NavigationItem[] = [
  { slug: "work", label: "Work", href: "/work", order: 1 },
  {
    slug: "research",
    label: "Research",
    href: "/research",
    order: 2,
  },
  {
    slug: "journey",
    label: "Journey",
    href: "/#journey",
    order: 3,
  },
  {
    slug: "contact",
    label: "Contact",
    href: "/#contact",
    order: 4,
  },
];

// jsdom has no matchMedia, which the menu's color-mode control reads.
beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  });
});

afterEach(() => {
  navigationState.pathname = "/";
  window.history.replaceState(null, "", "/");
});

describe("current navigation treatment", () => {
  it("matches route descendants and exact home-page sections", () => {
    expect(isNavigationItemCurrent("/work", "/work/bijoy2unicode")).toBe(true);
    expect(isNavigationItemCurrent("/research", "/work")).toBe(false);
    expect(isNavigationItemCurrent("/#journey", "/", "#journey")).toBe(true);
    expect(isNavigationItemCurrent("/#journey", "/", "#contact")).toBe(false);
  });

  it("supports configured base paths and trailing slashes", () => {
    expect(
      isNavigationItemCurrent(
        "/jehadurre.me/research",
        "/jehadurre.me/research/",
      ),
    ).toBe(true);
  });
});

describe("mobile navigation", () => {
  it("opens with focus inside, closes on Escape, and restores trigger focus", async () => {
    const user = userEvent.setup();
    render(<MobileNavigation currentSlug="work" items={navigation} />);

    const trigger = screen.getByRole("button", { name: "Menu" });
    await user.click(trigger);

    expect(screen.getByRole("dialog", { name: "Explore the portfolio" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Close navigation menu" }),
    ).toHaveFocus();
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "aria-current",
      "location",
    );

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("traps Tab focus and keeps every destination as a normal link", async () => {
    const user = userEvent.setup();
    render(<MobileNavigation items={navigation} />);

    await user.click(screen.getByRole("button", { name: "Menu" }));
    const closeButton = screen.getByRole("button", {
      name: "Close navigation menu",
    });
    const lastControl = screen.getByRole("button", { name: "System" });

    await user.tab({ shift: true });
    expect(lastControl).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();

    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "Journey" })).toHaveAttribute(
      "href",
      "/#journey",
    );
  });
});

describe("deep-link focus", () => {
  it("places focus on the referenced section after direct navigation", async () => {
    window.history.replaceState(null, "", "/#journey");

    render(
      <>
        <section id="journey">Journey</section>
        <DeepLinkFocus />
      </>,
    );

    const target = screen.getByText("Journey");
    await waitFor(() => expect(target).toHaveFocus());
    expect(target).toHaveAttribute("tabindex", "-1");
  });

  /** Validates: Requirement 5.5 */
  it("moves focus to the route title after client-side detail navigation", async () => {
    const { rerender } = render(
      <>
        <main>
          <h1 data-route-focus tabIndex={-1}>Work</h1>
        </main>
        <DeepLinkFocus />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Work" })).not.toHaveFocus();

    navigationState.pathname = "/work/bijoy2unicode";
    rerender(
      <>
        <main>
          <h1 data-route-focus tabIndex={-1}>Bijoy2Unicode</h1>
        </main>
        <DeepLinkFocus />
      </>,
    );

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Bijoy2Unicode" }),
      ).toHaveFocus(),
    );
  });
});
