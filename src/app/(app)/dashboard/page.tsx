import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const cookieStore = await cookies();
  const isGuest = !user && cookieStore.get("pova_guest")?.value === "1";

  // Strict route protection: unauthenticated users get redirected to /login
  if (!user && !isGuest) {
    redirect("/login");
  }

  // If user is authenticated, check whether onboarding is completed in Supabase
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed_at, avg_cycle_length")
      .eq("id", user.id)
      .maybeSingle();

    const p = profile as { onboarding_completed_at?: string | null; avg_cycle_length?: number | null } | null;
    if (!p || !p.onboarding_completed_at || !p.avg_cycle_length) {
      redirect("/onboarding");
    }
  }

  return <DashboardClient user={user} />;
}
