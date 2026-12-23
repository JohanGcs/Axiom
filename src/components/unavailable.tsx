"use client";

import { usePreferences } from "./preferences-provider";
import { icons, type Section } from "./navigation";

export function Unavailable({ section }: { section: Exclude<Section, "settings"> }) {
  const { messages } = usePreferences();
  const Icon = icons[section];
  return (
    <section className="empty">
      <div className="emblem" aria-hidden="true"><Icon /></div>
      <span className="status">{messages.status}</span>
      <h1>{messages[section]}</h1>
      <p>{messages[`${section}Info`]}</p>
    </section>
  );
}
