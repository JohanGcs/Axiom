"use client";

import { Globe } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "../../components/brand";
import { usePreferences } from "../../components/preferences-provider";

export default function Access({ children }: { children: ReactNode }) {
  const { messages: m, change, language } = usePreferences();
  return (
    <main className="access">
      <div className="art">
        <Brand />
        <div className="axes" aria-hidden="true"><i /><b /></div>
        <p>{m.slogan}</p>
      </div>
      <div className="access-body">
        <label className="locale">
          <Globe aria-hidden="true" />
          <select aria-label={m.language} value={language}
            onChange={e => change({language: e.target.value === "es" ? "es" : e.target.value === "en" ? "en" : "browser"})}>
            <option value="browser">{m.browser}</option>
            <option value="es">{m.spanish}</option>
            <option value="en">{m.english}</option>
          </select>
        </label>
        {children}
      </div>
    </main>
  );
}
