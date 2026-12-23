"use client";

import { Check, ChevronDown } from "lucide-react";
import { themes } from "../../../i18n/preferences";
import { usePreferences } from "../../../components/preferences-provider";
import { Brand } from "../../../components/brand";

function Preview() {
  return (
    <div className="mini" aria-hidden="true">
      <div><Brand /><i /><i /><i /><i /></div>
      <div><i /><i /><i /><i /><i /><i /></div>
    </div>
  );
}

export default function Settings() {
  const { messages: m, language, theme, change, failed } = usePreferences();
  return (
    <div className="settings">
      <h1 className="sr-only">{m.settings}</h1>
      <fieldset>
        <legend>{m.appearance}</legend>
        <div className="choices">
          {themes.map(mode => (
            <label key={mode}>
              <input type="radio" name="theme" className="sr-only" checked={theme === mode}
                onChange={() => change({ theme: mode })} />
              <div className={"preview " + mode} aria-hidden="true">
                <Preview />{mode === "auto" && <Preview />}
              </div>
              <span><i>{theme === mode && <Check aria-hidden="true" />}</i>{m[mode]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <hr />
      <h2>{m.language}</h2>
      <label className="language">
        {m.interfaceLanguage}
        <span>
          <select value={language} onChange={event => {
            const value = event.target.value;
            if (value === "browser" || value === "es" || value === "en") change({ language: value });
          }}>
            <option value="browser">{m.browser}</option>
            <option value="es">{m.spanish}</option>
            <option value="en">{m.english}</option>
          </select>
          <ChevronDown aria-hidden="true" />
        </span>
      </label>
      <p role="status">{failed ? m.blocked : m.local}</p>
    </div>
  );
}
