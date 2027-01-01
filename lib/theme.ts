export const THEME_STORAGE_KEY = "portfolio-theme";
export const THEME_CHANGE_EVENT = "portfolio-theme-change";
export const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";

export const themeModes = ["light", "dark", "system"] as const;

export type ThemeMode = (typeof themeModes)[number];
export type ResolvedTheme = Exclude<ThemeMode, "system">;

type ThemeRoot = Pick<HTMLElement, "dataset">;
type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && themeModes.includes(value as ThemeMode);
}

export function readThemePreference(storage: ThemeStorage): ThemeMode {
  try {
    const storedMode = storage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(storedMode) ? storedMode : "system";
  } catch {
    return "system";
  }
}

export function persistThemePreference(
  storage: ThemeStorage,
  mode: ThemeMode,
): void {
  try {
    storage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // The selected theme still applies for this document when storage is blocked.
  }
}

export function resolveTheme(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedTheme {
  return mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode;
}

export function applyTheme(
  root: ThemeRoot,
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedTheme {
  const resolvedTheme = resolveTheme(mode, systemPrefersDark);
  root.dataset.theme = resolvedTheme;
  root.dataset.themeMode = mode;
  return resolvedTheme;
}

const serializedStorageKey = JSON.stringify(THEME_STORAGE_KEY);
const serializedDarkModeQuery = JSON.stringify(DARK_MODE_QUERY);

/** Runs synchronously in the document head so the resolved theme precedes paint. */
export const themeInitializationScript = `(function(){var m="system";try{var s=localStorage.getItem(${serializedStorageKey});if(s==="light"||s==="dark"||s==="system")m=s}catch(e){}var d=false;try{d=window.matchMedia(${serializedDarkModeQuery}).matches}catch(e){}var r=m==="system"?(d?"dark":"light"):m;var h=document.documentElement;h.dataset.theme=r;h.dataset.themeMode=m})()`;
