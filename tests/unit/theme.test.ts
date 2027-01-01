import { describe, expect, it, vi } from "vitest";
import {
  applyTheme,
  isThemeMode,
  persistThemePreference,
  readThemePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
  themeInitializationScript,
} from "@/lib/theme";

describe("theme preference utilities", () => {
  it("accepts only supported modes", () => {
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("sepia")).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });

  it("reads valid stored modes and defaults invalid or unavailable storage to system", () => {
    expect(
      readThemePreference({
        getItem: () => "dark",
        setItem: vi.fn(),
      }),
    ).toBe("dark");
    expect(
      readThemePreference({
        getItem: () => "sepia",
        setItem: vi.fn(),
      }),
    ).toBe("system");
    expect(
      readThemePreference({
        getItem: () => {
          throw new Error("blocked");
        },
        setItem: vi.fn(),
      }),
    ).toBe("system");
  });

  it("persists a selected mode without failing when storage is blocked", () => {
    const setItem = vi.fn();
    persistThemePreference({ getItem: vi.fn(), setItem }, "light");
    expect(setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, "light");

    expect(() =>
      persistThemePreference(
        {
          getItem: vi.fn(),
          setItem: () => {
            throw new Error("blocked");
          },
        },
        "dark",
      ),
    ).not.toThrow();
  });

  it("resolves and applies explicit and system themes", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");

    const root = document.createElement("html");
    expect(applyTheme(root, "system", true)).toBe("dark");
    expect(root.dataset.theme).toBe("dark");
    expect(root.dataset.themeMode).toBe("system");
  });
});

describe("pre-paint theme initialization", () => {
  function runInitialization(storedMode: string | null, systemPrefersDark: boolean) {
    const root = document.documentElement;
    root.removeAttribute("data-theme");
    root.removeAttribute("data-theme-mode");

    const getItem = vi.fn(() => storedMode);
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: { getItem },
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: systemPrefersDark })),
    });

    window.eval(themeInitializationScript);
    return root;
  }

  it("uses the system preference on first load before paint", () => {
    const root = runInitialization(null, true);
    expect(root.dataset.themeMode).toBe("system");
    expect(root.dataset.theme).toBe("dark");
  });

  it("applies a stored explicit mode instead of the system preference", () => {
    const root = runInitialization("light", true);
    expect(root.dataset.themeMode).toBe("light");
    expect(root.dataset.theme).toBe("light");
  });

  it("treats a stored system mode as a live system preference", () => {
    const root = runInitialization("system", false);
    expect(root.dataset.themeMode).toBe("system");
    expect(root.dataset.theme).toBe("light");
  });
});
