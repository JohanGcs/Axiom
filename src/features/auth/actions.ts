"use server";

import { createClient } from "@supabase/supabase-js";
import { serverClient } from "../../infrastructure/supabase/server";
import { email, password, profile, token } from "./validation";

export async function authenticate(data: FormData) {
  const db = await serverClient(true);
  if (!db) return "unavailable";
  const mode = data.get("mode");
  const address = email.safeParse(data.get("email"));
  const secret = password.safeParse(data.get("password"));
  if (mode === "reset") {
    const ticket = token.safeParse({ type: data.get("type"), hash: data.get("hash") });
    if (!ticket.success) return "expired";
    if (!secret.success || data.get("confirm") !== secret.data) return "mismatch";
    // Keep the one-time session isolated from any existing browser session.
    const isolated = createClient("http://127.0.0.1:54321", process.env.SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await isolated.auth.verifyOtp({ type: ticket.data.type, token_hash: ticket.data.hash });
    if (error) return "expired";
    const updated = await isolated.auth.updateUser({ password: secret.data });
    await isolated.auth.signOut();
    return updated.error ? "expired" : "changed";
  }
  if (!address.success) return "invalid";
  if (mode === "forgot") {
    const { error } = await db.auth.resetPasswordForEmail(address.data);
    return error && (!error.status || error.status >= 500) ? "unavailable" : "sent";
  }
  if (mode !== "login" || !secret.success) return "invalid";
  const { error } = await db.auth.signInWithPassword({ email: address.data, password: secret.data });
  if (error) return error.status && error.status < 500 ? "invalid" : "unavailable";
  return "ok";
}

export async function signOut() {
  const db = await serverClient(true);
  if (!db) return false;
  const { error } = await db.auth.signOut({ scope: "local" });
  return !error;
}

export async function saveProfile(input: unknown) {
  const parsed = profile.safeParse(input);
  if (!parsed.success) return "invalidProfile";
  const db = await serverClient(true);
  if (!db) return "unavailable";
  const { data: { user } } = await db.auth.getUser();
  if (!user?.email_confirmed_at || user.is_anonymous) return "signedOut";
  const { version, ...fields } = parsed.data;
  const table = db.from("profiles");
  const query = version === 0 ? table.insert(fields) :
    table.update(fields).eq("user_id", user.id).eq("version", version);
  const { data, error } = await query.select("version").maybeSingle();
  if (error?.code === "23505" || (!error && !data)) return "conflict";
  if (error) return error.code === "23514" ? "invalidProfile" : "unavailable";
  return "ok";
}
