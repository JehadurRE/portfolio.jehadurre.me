import { act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { axe } from "jest-axe";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeController } from "@/app/components/ThemeController";
import { DARK_MODE_QUERY, THEME_STORAGE_KEY } from "@/lib/theme";

type ChangeListener = (event: MediaQueryListEvent) => void;

function installMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<ChangeListener>();
  const mediaQuery = {
    get matches() {
      return matches;
    },
    media: DARK_MODE_QUERY,
    onchange: null,
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.add(listener);
    }),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.delete(listener);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => mediaQuery),
  });

  return {
    setMatches(nextMatches: boolean) {
      matches = nextMatches;
      const event = { matches, media: DARK_MODE_QUERY } as MediaQueryListEvent;
      listeners.forEach((listener) => listener(event));
    },
  };
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-theme-mode");
  installMatchMedia(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ThemeController", () => {
  it("starts in system mode and has no automated accessibility violations", async () => {
    const { container } = render(<ThemeController />);

    expect(screen.getByRole("group", { name: "Color mode" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "System" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(document.documentElement.dataset.theme).toBe("light");
    const accessibilityResults = await axe(container);
    expect(accessibilityResults.violations).toEqual([]);
  });

  it("restores a stored mode and persists a new selection", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    const user = userEvent.setup();
    render(<ThemeController />);

    expect(await screen.findByRole("button", { name: "Dark", pressed: true })).toBeVisible();
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: "Light" }));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.dataset.themeMode).toBe("light");
  });

  it("follows system changes only while system mode is selected", async () => {
    const media = installMatchMedia(false);
    const user = userEvent.setup();
    render(<ThemeController />);

    act(() => media.setMatches(true));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.themeMode).toBe("system");

    await user.click(screen.getByRole("button", { name: "Light" }));
    act(() => media.setMatches(false));
    act(() => media.setMatches(true));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("supports keyboard selection with visible button semantics", async () => {
    const user = userEvent.setup();
    render(<ThemeController />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Light" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("hydrates stored preferences without a hydration mismatch", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.themeMode = "dark";
    const hydrationErrors: unknown[][] = [];
    const errorSpy = vi.spyOn(console, "error").mockImplementation((...args) => {
      hydrationErrors.push(args);
    });
    const container = document.createElement("div");
    container.innerHTML = renderToString(<ThemeController />);
    document.body.append(container);

    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <ThemeController />);
    });

    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(hydrationErrors).toEqual([]);

    await act(async () => root!.unmount());
    container.remove();
    errorSpy.mockRestore();
  });
});
