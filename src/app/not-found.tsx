"use client";

import Link from "next/link";
import { usePreferences } from "../components/preferences-provider";

export default function NotFound() {
  const { messages } = usePreferences();
  return (
    <main className="empty">
      <span className="status">404</span>
      <h1>{messages.notFound}</h1>
      <Link className="back" href="/today">{messages.back}</Link>
    </main>
  );
}
