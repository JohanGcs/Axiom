import type { ReactNode } from "react";
import { cookies, headers } from "next/headers";
import { GeistSans } from "geist/font/sans";
import { preferences } from "../i18n/preferences";
import { PreferencesProvider } from "../components/preferences-provider";
import { session } from "../infrastructure/supabase/server";
import "./globals.css";

export const metadata = { title: "Axiom" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  // Private routes enforce authorization separately, even if preferences fail.
  const account = jar.getAll().some(cookie => cookie.name.startsWith("sb-"))
    ? await session().catch(() => null) : null;
  const initial = preferences(
    account?.profile?.theme ?? jar.get("axiom-theme")?.value,
    account?.profile?.locale ?? jar.get("axiom-language")?.value,
    (await headers()).get("accept-language"),
  );
  const lang = initial.language === "browser" ? initial.browser : initial.language;
  return (
    <html lang={lang} data-theme={initial.theme} className={GeistSans.className}>
      <body>
        <PreferencesProvider initial={initial}>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
