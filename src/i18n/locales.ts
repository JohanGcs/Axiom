export type Locale = "es" | "en";

export function resolveLocale(header: string | null): Locale {
  let result: Locale = "es";
  let highest = 0;
  for (const item of header?.split(",") ?? []) {
    const match = /^(es|en)(?:-[a-z0-9]+)*(?:;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/.exec(
      item.trim().toLowerCase(),
    );
    if (!match) continue;
    const quality = Number(match[2] ?? 1);
    if (quality > highest) {
      result = match[1] === "en" ? "en" : "es";
      highest = quality;
    }
  }
  return result;
}
