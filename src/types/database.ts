// Placeholder. Regenerate against your live project with:
//   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string | null;
          avg_cycle_length: number | null;
          avg_period_length: number | null;
          pregnancy_mode: boolean;
          dark_mode_preference: "light" | "dark" | "system" | null;
          locale: string | null;
          onboarding_completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
    };
  };
}
