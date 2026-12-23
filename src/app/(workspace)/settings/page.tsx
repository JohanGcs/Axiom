import { requireSession } from "../../../infrastructure/supabase/server";
import { ProfileForm } from "../../../features/auth/profile-form";
import { redirect } from "next/navigation";

export default async function Settings() {
  const { email, profile } = await requireSession();
  if (!profile) redirect("/onboarding");
  return <ProfileForm email={email} initial={profile} />;
}
