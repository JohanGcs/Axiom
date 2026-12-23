"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { catalogs } from "../i18n/messages";
import type { preferences, Language, Theme } from "../i18n/preferences";

type Preferences = ReturnType<typeof preferences>;
type Options = {
  theme: Theme;
  language: Language;
  messages: typeof catalogs.es;
  change: (setting: { theme: Theme } | { language: Language }) => void;
  failed: boolean;
};

const Context = createContext<Options | null>(null);

export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing PreferencesProvider");
  return value;
}

export function PreferencesProvider({ initial, children }: {
  initial: Preferences;
  children: ReactNode;
}) {
  const [current, setCurrent] = useState(initial);
  const [failed, setFailed] = useState(false);
  const { theme, language, browser } = current;
  const locale = language === "browser" ? browser : language;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.theme = theme;
  }, [locale, theme]);

  const change: Options["change"] = (setting) => {
    setCurrent(prev => ({ ...prev, ...setting }));
    const pair = "theme" in setting ? "axiom-theme=" + setting.theme : "axiom-language=" + setting.language;
    try {
      document.cookie = pair + "; Path=/; Max-Age=31536000; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "");
      setFailed(!document.cookie.split("; ").includes(pair));
    } catch {
      setFailed(true);
    }
  };

  return (
    <Context.Provider value={{ theme, language, messages: catalogs[locale], change, failed }}>
      {children}
    </Context.Provider>
  );
}
