import { expect, it } from "vitest";
import { resolveLocale } from "./locales";
import en from "./messages/en.json";
import es from "./messages/es.json";

function matchesCatalog(candidate: Record<string, string>) {
  return Object.keys(candidate).length === Object.keys(es).length &&
    Object.keys(es).every(key => candidate[key]?.trim());
}

it("keeps both catalogs complete and nonempty", () => {
  expect(matchesCatalog(es)).toBe(true);
  expect(matchesCatalog(en)).toBe(true);
});

it("rejects missing, additional and blank translations", () => {
  expect(matchesCatalog({ today: "Today" })).toBe(false);
  expect(matchesCatalog({ ...en, extra: "Extra" })).toBe(false);
  expect(matchesCatalog({ ...en, today: " " })).toBe(false);
});

it.each([
  [null, "es"], ["fr", "es"], ["ES-co", "es"], ["en-US", "en"],
  ["es;q=0.4, en;q=0.8", "en"], ["en;q=0", "es"],
  ["en;q=invalid", "es"], ["fr, en-GB, es", "en"],
])("resolves %s to %s", (header, expected) => {
  expect(resolveLocale(header)).toBe(expected);
});
