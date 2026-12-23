import { z } from "zod";

export const email = z.string().trim().max(254).pipe(z.email());
export const password = z.string().min(12).max(128);
export const token = z.object({
  type: z.enum(["invite", "recovery"]),
  hash: z.string().regex(/^[a-zA-Z0-9_-]{32,256}$/),
});

export const profile = z.object({
  locale: z.enum(["es", "en"]),
  theme: z.enum(["light", "dark", "auto"]),
  timezone: z.string().max(100).refine(value => {
    if (value === "UTC") return true;
    if (!/^[A-Za-z]+\//.test(value)) return false;
    try {
      new Intl.DateTimeFormat("en", { timeZone: value });
      return true;
    } catch { return false; }
  }),
  version: z.number().int().min(0).max(2147483647),
}).strict();

export type Profile = z.infer<typeof profile>;
