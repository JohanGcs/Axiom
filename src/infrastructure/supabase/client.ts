import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { Database } from "./database.types";

export function localClient(cookies: CookieMethodsServer) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!key?.startsWith("sb_publishable_")) return null;
  return createServerClient<Database>("http://127.0.0.1:54321", key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", path: "/" },
    cookies,
  });
}
