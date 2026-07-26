"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  useEffect(() => {
    const supabase = createClient();
    setGuest(document.cookie.includes("pova_guest=1"));

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        document.cookie = "pova_guest=; path=/; max-age=0";
        setGuest(false);
      }
      setHydrated(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        document.cookie = "pova_guest=; path=/; max-age=0";
        setGuest(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [setUser, setGuest, setHydrated]);

  return <>{children}</>;
}
