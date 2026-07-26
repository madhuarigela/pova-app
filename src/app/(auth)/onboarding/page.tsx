"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [heightCm, setHeightCm] = useState<string>("");
  const [weightKg, setWeightKg] = useState<string>("");
  const [lastPeriodDate, setLastPeriodDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().split("T")[0] || "";
  });
  const [avgCycleLength, setAvgCycleLength] = useState<number>(28);
  const [avgPeriodLength, setAvgPeriodLength] = useState<number>(5);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/login");
        return;
      }

      // Prefill name from user metadata if available
      const prefillName = user.user_metadata?.name || user.user_metadata?.full_name || "";
      if (prefillName) setName(prefillName);

      // Check if profile already has data
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle()
        .then(({ data: profile }) => {
          if (profile) {
            const p = profile as ProfileRow;
            if (p.name) setName(p.name);
            if (p.date_of_birth) setDob(p.date_of_birth);
            if (p.height_cm) setHeightCm(String(p.height_cm));
            if (p.weight_kg) setWeightKg(String(p.weight_kg));
            if (p.avg_cycle_length) setAvgCycleLength(p.avg_cycle_length);
            if (p.avg_period_length) setAvgPeriodLength(p.avg_period_length);
          }
          setFetchingUser(false);
        });
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("User session expired. Please sign in again.");
        setLoading(false);
        return;
      }

      // 1. Save profile to Supabase
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        name: name.trim() || null,
        date_of_birth: dob || null,
        height_cm: heightCm ? Number(heightCm) : null,
        weight_kg: weightKg ? Number(weightKg) : null,
        avg_cycle_length: Number(avgCycleLength),
        avg_period_length: Number(avgPeriodLength),
        onboarding_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
        return;
      }

      // 2. Save initial period log if lastPeriodDate provided
      if (lastPeriodDate) {
        await supabase.from("cycle_logs").insert({
          user_id: user.id,
          start_date: lastPeriodDate,
          flow_intensity: "medium",
        });
      }

      // 3. Redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save onboarding data.";
      setError(msg);
      setLoading(false);
    }
  };

  if (fetchingUser) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md text-center py-8 text-ink-muted text-sm">
          Loading health profile setup...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <GlassCard>
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-plum-100 dark:bg-plum-900/50 text-plum-700 dark:text-plum-300 mb-3">
              <Heart className="h-6 w-6 animate-pulse" />
            </div>
            <h1 className="text-2xl font-display font-bold text-ink">Set Up Your POVA Profile</h1>
            <p className="text-ink-muted text-sm mt-1">
              Enter your real cycle parameters to enable personalized calculations.
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-5 p-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <Input
              label="Full Name (optional)"
              placeholder="e.g. Maria Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-ink block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink block mb-1">Height (cm)</label>
                <input
                  type="number"
                  placeholder="165"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink block mb-1">Weight (kg)</label>
                <input
                  type="number"
                  placeholder="60"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-border space-y-3">
              <span className="text-xs font-semibold uppercase font-mono tracking-wider text-plum-700 dark:text-plum-300 block">
                Cycle Tracking Parameters
              </span>

              <div>
                <label className="text-xs font-semibold text-ink block mb-1">Last Period Start Date *</label>
                <input
                  type="date"
                  required
                  value={lastPeriodDate}
                  onChange={(e) => setLastPeriodDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-ink block mb-1">
                    Avg Cycle Length ({avgCycleLength} Days)
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="60"
                    value={avgCycleLength}
                    onChange={(e) => setAvgCycleLength(Number(e.target.value))}
                    className="w-full accent-plum-700 bg-surface-raised rounded-lg h-2"
                  />
                  <span className="text-[10px] text-ink-faint">Range: 15 - 60 days</span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-ink block mb-1">
                    Avg Period Length ({avgPeriodLength} Days)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={avgPeriodLength}
                    onChange={(e) => setAvgPeriodLength(Number(e.target.value))}
                    className="w-full accent-plum-700 bg-surface-raised rounded-lg h-2"
                  />
                  <span className="text-[10px] text-ink-faint">Range: 1 - 15 days</span>
                </div>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full mt-4 bg-plum-700 hover:bg-plum-900 text-white" loading={loading}>
              Complete Onboarding & View Dashboard
            </Button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
