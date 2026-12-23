import type { ReactNode } from "react";
import { cookies, headers } from "next/headers";
import { GeistSans } from "geist/font/sans";
import { preferences } from "../i18n/preferences";
import { PreferencesProvider } from "../components/preferences-provider";
import "./globals.css";

export const metadata = { title: "Axiom" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const initial = preferences(
    jar.get("axiom-theme")?.value,
    jar.get("axiom-language")?.value,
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
