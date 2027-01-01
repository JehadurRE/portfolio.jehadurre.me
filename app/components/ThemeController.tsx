"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  DARK_MODE_QUERY,
  persistThemePreference,
  readThemePreference,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type ThemeMode,
  themeModes,
} from "@/lib/theme";

const labels: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

function getThemeSnapshot(): ThemeMode {
  return readThemePreference(window.localStorage);
}

function getServerThemeSnapshot(): ThemeMode {
  return "system";
}

function subscribeToThemePreference(onStoreChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === THEME_STORAGE_KEY) onStoreChange();
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function applySelectedTheme(mode: ThemeMode, mediaQuery: MediaQueryList) {
  applyTheme(document.documentElement, mode, mediaQuery.matches);
}

export function ThemeController() {
  const mode = useSyncExternalStore(
    subscribeToThemePreference,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useLayoutEffect(() => {
    const mediaQuery = window.matchMedia(DARK_MODE_QUERY);
    applySelectedTheme(mode, mediaQuery);

    function handleSystemChange() {
      if (readThemePreference(window.localStorage) === "system") {
        applySelectedTheme("system", mediaQuery);
      }
    }

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => mediaQuery.removeEventListener("change", handleSystemChange);
  }, [mode]);

  function selectMode(nextMode: ThemeMode) {
    persistThemePreference(window.localStorage, nextMode);
    applySelectedTheme(nextMode, window.matchMedia(DARK_MODE_QUERY));
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  return (
    <fieldset className="theme-controller">
      <legend>Color mode</legend>
      <div className="theme-controller__options">
        {themeModes.map((themeMode) => (
          <button
            aria-pressed={mode === themeMode}
            className="theme-controller__option"
            data-active={mode === themeMode ? "true" : undefined}
            key={themeMode}
            onClick={() => selectMode(themeMode)}
            type="button"
          >
            {labels[themeMode]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
