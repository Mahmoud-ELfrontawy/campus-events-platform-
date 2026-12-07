export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "campushub-theme";

function readStoredPreference(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {
    // Use the operating system preference when storage is unavailable.
  }
  return "system";
}

function resolveTheme(preference: ThemePreference) {
  if (preference !== "system") return preference;
  const systemPreference = window.matchMedia?.("(prefers-color-scheme: dark)");
  return systemPreference?.matches ? "dark" : "light";
}

export function getThemePreference(): ThemePreference {
  return typeof window === "undefined" ? "system" : readStoredPreference();
}

export function applyTheme(preference: ThemePreference, persist = false) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const theme = resolveTheme(preference);
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.style.colorScheme = theme;

  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColor) themeColor.content = theme === "dark" ? "#0B1220" : "#F5F7FB";

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // The selected theme remains active until this page is closed.
    }
  }
}

export function setThemePreference(preference: ThemePreference) {
  applyTheme(preference, true);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  applyTheme(readStoredPreference());
  const systemPreference = window.matchMedia?.("(prefers-color-scheme: dark)");
  systemPreference?.addEventListener("change", () => {
    if (readStoredPreference() === "system") applyTheme("system");
  });
}
