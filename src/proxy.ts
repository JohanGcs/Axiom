import { NextResponse, type NextRequest } from "next/server";
import { localClient } from "./infrastructure/supabase/client";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = localClient({
    getAll: () => request.cookies.getAll(),
    setAll(changes, headers) {
      for (const { name, value } of changes) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of changes) response.cookies.set(name, value, options);
      for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
    },
  });
  // Refresh here, authorize again in each server operation.
  if (client) await client.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
