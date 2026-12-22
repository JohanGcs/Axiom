import type { ReactNode } from "react";
import { getMessages } from "../i18n/messages";
import "./globals.css";

export const metadata = { title: "Axiom" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale } = await getMessages();
  return (
    <html lang={locale}>
      <body className="mx-auto max-w-3xl px-6 py-10 sm:px-12">
        <header className="border-b border-[var(--border)] pb-5 text-xl font-semibold tracking-tight">
          <span aria-hidden="true" className="mr-2 text-[var(--accent)]">✳</span>
          axiom
        </header>
        <main className="pt-14 sm:pt-24">{children}</main>
      </body>
    </html>
  );
}
