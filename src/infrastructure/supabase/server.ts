import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { profile } from "../../features/auth/validation";
import { localClient } from "./client";

export async function serverClient(writable = false) {
  const jar = await cookies();
  return localClient({
    getAll: () => jar.getAll(),
    setAll(changes) {
      if (writable) for (const { name, value, options } of changes) jar.set(name, value, options);
    },
  });
}

export const session = cache(async () => {
  const db = await serverClient();
  if (!db) return null;
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user?.email || !user.email_confirmed_at || user.is_anonymous) return null;
  const result = await db.from("profiles").select("locale,theme,timezone,version")
    .eq("user_id", user.id).maybeSingle();
  if (result.error) throw new Error("Profile unavailable");
  return { email: user.email, profile: result.data ? profile.parse(result.data) : null };
});

export async function requireSession() {
  const account = await session();
  if (!account) redirect("/login");
  return account;
}
