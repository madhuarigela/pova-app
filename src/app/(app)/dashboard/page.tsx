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

  // Strict route protection: unauthenticated + non-guest users get redirected to /login
  if (!user && !isGuest) {
    redirect("/login");
  }

  return <DashboardClient user={user} />;
}
