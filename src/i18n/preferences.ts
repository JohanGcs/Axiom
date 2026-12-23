import { resolveLocale, type Locale } from "./locales";

export const themes = ["light", "dark", "auto"] as const;
export type Theme = typeof themes[number];
export type Language = Locale | "browser";

export function preferences(theme?: string, language?: string, header: string | null = null) {
  const mode: Theme = theme === "light" || theme === "dark" ? theme : "auto";
  const choice: Language = language === "en" || language === "es" ? language : "browser";
  return { theme: mode, language: choice, browser: resolveLocale(header) };
}
