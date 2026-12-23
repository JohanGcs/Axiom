"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { usePreferences } from "../../components/preferences-provider";
import { authenticate } from "./actions";

type Result = Exclude<Awaited<ReturnType<typeof authenticate>>, "ok">;

export function AuthForm({mode}: {mode: "login" | "forgot" | "reset"}) {
  const { messages: m } = usePreferences();
  const [visible, show] = useState(false);
  const [pending, wait] = useState(false);
  const [message, notify] = useState<Result>();
  const ticket = useRef("");
  const reset = mode === "reset";
  useEffect(() => {
    if (reset && location.hash) {
      ticket.current = location.hash.slice(1);
      history.replaceState(null, "", location.pathname);
    }
  }, [reset]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (reset) {
      const [type, hash] = ticket.current.split("=");
      data.set("type", type ?? "");
      data.set("hash", hash ?? "");
    }
    wait(true);
    notify(undefined);
    try {
      const result = await authenticate(data);
      if (result === "ok") {
        if (typeof BroadcastChannel !== "undefined") new BroadcastChannel("axiom-session").postMessage("refresh");
        location.replace("/today");
        return;
      }
      if (result === "changed" || result === "sent") form.reset();
      notify(result);
    } catch { notify("unavailable"); }
    finally { wait(false); }
  }

  return (
    <form className="access-form" onSubmit={submit}>
      <input type="hidden" name="mode" value={mode} />
      <h1>{m[mode]}</h1>
      {mode === "login" && <p>{m.invite}</p>}
      {reset && <p>{m.hint}</p>}
      {!reset && <label>{m.email}<input type="email" name="email" autoComplete="username" maxLength={254} required /></label>}
      {mode !== "forgot" && <>
        <label htmlFor="password">{m.password}</label>
        <div className="secret">
          <input id="password" name="password" type={visible ? "text" : "password"} required
            minLength={12} maxLength={128} autoComplete={reset ? "new-password" : "current-password"} />
          <button type="button" aria-label={visible ? m.hide : m.show} onClick={() => show(!visible)}>
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </>}
      {reset && <label>{m.confirm}<input name="confirm" type="password" autoComplete="new-password" required /></label>}
      {message && <p role="status">{m[message]}</p>}
      {message !== "changed" && <button className="primary-action" disabled={pending}>
        {pending ? m.busy : mode === "login" ? m.enter : reset ? m.reset : m.send}
      </button>}
      {mode === "login" ? <a href="/forgot-password">{m.forgot}</a> : <a href="/login">{m.backLogin}</a>}
      {message === "expired" && <a href="/forgot-password">{m.newLink}</a>}
    </form>
  );
}
