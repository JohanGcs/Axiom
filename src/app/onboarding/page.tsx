import { redirect } from "next/navigation";
import { requireSession } from "../../infrastructure/supabase/server";
import { ProfileForm } from "../../features/auth/profile-form";
import { SessionGuard } from "../../features/auth/session-guard";

export default async function Onboarding() {
  const { email, profile } = await requireSession();
  if (profile) redirect("/today");
  return <main><SessionGuard /><ProfileForm email={email} /></main>;
}
