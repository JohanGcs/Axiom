import { headers } from "next/headers";
import { resolveLocale } from "./locales";
import en from "./messages/en.json";
import es from "./messages/es.json";

export async function getMessages() {
  const locale = resolveLocale((await headers()).get("accept-language"));
  return { locale, messages: { en, es }[locale] };
}
