"use client";

import { Check, LogOut, CircleUserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Brand } from "../../components/brand";
import { usePreferences } from "../../components/preferences-provider";
import { themes } from "../../i18n/preferences";
import { resolveLocale } from "../../i18n/locales";
import { saveProfile, signOut } from "./actions";
import type { Profile } from "./validation";

function Preview() {
  return (
    <div className="mini" aria-hidden="true">
      <div><Brand /><i /><i /><i /><i /></div>
      <div><i /><i /><i /><i /><i /><i /></div>
    </div>
  );
}


type Failure = "conflict" | "invalidProfile" | "unavailable";

export function ProfileForm({ email, initial }: { email: string; initial?: Profile }) {
  const { messages: m, theme: current, language, change, failed } = usePreferences();
  const [theme, setTheme] = useState(initial?.theme ?? current);
  const [lang, setLang] = useState(initial?.locale ?? language);
  const [zone, setZone] = useState(initial?.timezone ?? "");
  const [zones, setZones] = useState<string[]>([]);
  const [pending, wait] = useState(false);
  const [problem, report] = useState<Failure>();
  const [saved, confirm] = useState(false);
  const [version, setVersion] = useState(initial?.version ?? 0);

  useEffect(() => {
    const suggested = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const frame = requestAnimationFrame(() => {
      setZone(z => z || suggested);
      setZones([...new Set(["UTC", ...Intl.supportedValuesOf("timeZone"), suggested])]);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const locale = lang === "browser" ? resolveLocale(navigator.languages.join(",")) : lang;
    wait(true);
    report(undefined);
    confirm(false);
    try {
      const result = await saveProfile({ locale, theme, timezone: zone, version });
      if (result === "signedOut") return location.replace("/login");
      if (result !== "ok") return report(result);
      change({ theme });
      change({ language: locale });
      if (!initial) return location.replace("/today");
      setVersion(version + 1);
      confirm(true);
    } catch { report("unavailable"); }
    finally { wait(false); }
  }

  async function logout() {
    wait(true);
    try {
      if (await signOut()) {
        if (typeof BroadcastChannel !== "undefined") new BroadcastChannel("axiom-session").postMessage("refresh");
        location.replace("/login");
        return;
      }
      report("unavailable");
    } catch { report("unavailable"); }
    finally { wait(false); }
  }

  return (
    <div className={initial ? "settings account" : "settings account welcome"}>
      {!initial && <Brand />}
      <h1>{initial ? m.account : m.welcome}</h1>
      {!initial && <p>{m.setup}</p>}
      <p className="identity"><CircleUserRound aria-hidden="true" />{email}</p>
      <form onSubmit={save} onChange={() => confirm(false)}>
        <fieldset disabled={pending}>
          <legend>{m.appearance}</legend>
          <div className="choices">
          {themes.map(mode => (
            <label key={mode}>
              <input type="radio" name="theme" className="sr-only" checked={theme === mode}
                onChange={() => setTheme(mode)} />
              <div className={"preview " + mode} aria-hidden="true">
                <Preview />{mode === "auto" && <Preview />}
              </div>
              <span><i>{theme === mode && <Check aria-hidden="true" />}</i>{m[mode]}</span>
            </label>
          ))}
          </div>
          <label className="line">{m.interfaceLanguage}
            <select value={lang} onChange={e => setLang(e.target.value === "es" ? "es" : e.target.value === "en" ? "en" : "browser")}>
              <option value="browser">{m.browser}</option>
              <option value="es">{m.spanish}</option>
              <option value="en">{m.english}</option>
            </select>
          </label>
          {lang === "browser" && <p>{m.sync}</p>}
          <label className="line">{m.timezone}
            <select required value={zone} onChange={e => setZone(e.target.value)}>
              <option value="">{m.choose}</option>
              {zone && !zones.includes(zone) && <option>{zone}</option>}
              {zones.map(tz => <option key={tz}>{tz}</option>)}
            </select>
          </label>
          <button className="primary-action">{pending ? m.busy : initial ? m.save : m.continue}</button>
        </fieldset>
      </form>
      <p role="status">{problem ? m[problem] : saved ? m.saved : ""}</p>
      {failed && <p>{m.blocked}</p>}
      {problem === "conflict" && <button onClick={() => location.reload()}>{m.reload}</button>}
      <button className="logout" disabled={pending} onClick={logout}><LogOut aria-hidden="true" />{m.logout}</button>
    </div>
  );
}
