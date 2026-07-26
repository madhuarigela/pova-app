import { create } from "zustand";
import type { User } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  isGuest: boolean;
  hydrated: boolean;
  setUser: (user: User | null) => void;
  setGuest: (isGuest: boolean) => void;
  setHydrated: (v: boolean) => void;
}

// Client-side convenience mirror of the Supabase session (set once on load
// via a Server Component / auth listener). Never the source of truth for
// route protection — middleware + RLS own that.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isGuest: false,
  hydrated: false,
  setUser: (user) => set({ user }),
  setGuest: (isGuest) => set({ isGuest }),
  setHydrated: (v) => set({ hydrated: v }),
}));
