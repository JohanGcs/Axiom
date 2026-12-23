import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

export function keys() {
  let values;
  try {
    const win = process.platform === "win32";
    const output = execFileSync(win ? "cmd.exe" : "node_modules/.bin/supabase",
      [...(win ? ["/d", "/c", "node_modules\\.bin\\supabase.cmd"] : []), "status", "-o", "json"],
      { stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
    values = JSON.parse(output);
  } catch {
    throw new Error("Supabase local is not running. Start Docker and the Axiom stack first.");
  }
  if (values.API_URL !== "http://127.0.0.1:54321" ||
      !values.PUBLISHABLE_KEY?.startsWith("sb_publishable_") || !values.SECRET_KEY) {
    throw new Error("Unexpected local Supabase configuration");
  }
  return values;
}

export function clients() {
  const values = keys();
  const client = key => createClient(values.API_URL, key, {
    auth: {persistSession:false, autoRefreshToken:false, detectSessionInUrl:false}
  });
  return { admin: client(values.SECRET_KEY), guest: () => client(values.PUBLISHABLE_KEY) };
}

export async function fixture(admin) {
  const email = "axiom-" + crypto.randomUUID() + "@example.com";
  const password = crypto.randomUUID() + "Aa2!";
  const result = await admin.auth.admin.createUser({email,password,email_confirm:true});
  if (result.error) throw new Error("Local test account unavailable");
  return { id: result.data.user.id, email, password };
}
