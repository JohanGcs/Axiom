"use client";

import { usePreferences } from "../components/preferences-provider";

export default function ErrorPage() {
  const { messages } = usePreferences();
  return <main className="empty"><h1>{messages.unavailable}</h1>
    <button onClick={() => location.reload()}>{messages.reload}</button></main>;
}
