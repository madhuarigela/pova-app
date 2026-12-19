"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/ui/card";
import { readTracker, saveProfile, localDate } from "@/lib/local-tracker";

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
  const [lastPeriodDate, setLastPeriodDate] = useState("");
  const [avgCycleLength, setAvgCycleLength] = useState<number>(28);
  const [avgPeriodLength, setAvgPeriodLength] = useState<number>(5);

  useEffect(() => {
    try {
      const data = readTracker();
      const p = data.profile;
      if (p) {
        setName(p.name || "");
        setDob(p.date_of_birth || "");
        setHeightCm(p.height_cm == null ? "" : String(p.height_cm));
        setWeightKg(p.weight_kg == null ? "" : String(p.weight_kg));
        setAvgCycleLength(p.avg_cycle_length || 28);
        setAvgPeriodLength(p.avg_period_length || 5);
      }
      setLastPeriodDate([...data.cycleLogs].sort((a,b) => b.start_date.localeCompare(a.start_date))[0]?.start_date || "");
    } catch {
      setError("Unable to read saved data on this browser.");
    } finally {
      setFetchingUser(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (lastPeriodDate > localDate() || avgPeriodLength > avgCycleLength) throw new Error("Check the period date and cycle lengths.");
      saveProfile({
        name: name.trim() || null,
        date_of_birth: dob || null,
        height_cm: heightCm ? Number(heightCm) : null,
        weight_kg: weightKg ? Number(weightKg) : null,
        avg_cycle_length: avgCycleLength,
        avg_period_length: avgPeriodLength,
      }, lastPeriodDate);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save local data.");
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
              Enter your cycle parameters. They are saved only in this browser.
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
                  max={localDate()}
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
              Save & View Dashboard
            </Button>
          </form>
          <button type="button" onClick={() => router.push('/dashboard')} className="text-sm text-ink-muted mt-4 underline">Back to dashboard</button>
        </GlassCard>
      </div>
    </div>
  );
}
