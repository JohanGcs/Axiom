import { AuthForm } from "../../../features/auth/auth-form";
import { redirect } from "next/navigation";
import { session } from "../../../infrastructure/supabase/server";

export default async function Page() {
  if (await session()) redirect("/today");
  return <AuthForm mode="login" />;
}
