import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { requireSession } from "../../infrastructure/supabase/server";
import Workspace from "./workspace";
import { SessionGuard } from "../../features/auth/session-guard";

export default async function PrivateLayout({ children }: { children: ReactNode }) {
  const account = await requireSession();
  if (!account.profile) redirect("/onboarding");
  return (
    <>
      <SessionGuard />
      <Workspace>{children}</Workspace>
    </>
  );
}
