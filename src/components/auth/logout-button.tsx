"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    document.cookie = "pova_guest=; path=/; max-age=0";
    router.push("/login");
    router.refresh();
  };
  return (
    <Button variant="outline" onClick={handleLogout}>
      Sign out
    </Button>
  );
}
