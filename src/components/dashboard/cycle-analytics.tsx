"use client";
import { useState } from "react";
import { TrendingUp, BarChart2, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
} from "recharts";

import type { Database } from "@/types/database";

interface CycleAnalyticsProps {
  cycleLogs: Database["public"]["Tables"]["cycle_logs"]["Row"][];
  symptomLogs: Database["public"]["Tables"]["symptom_logs"]["Row"][];
}

export function CycleAnalytics({ cycleLogs, symptomLogs }: CycleAnalyticsProps) {
  const [activeTab, setActiveTab] = useState<"history" | "symptoms">("history");

  // Compute historical cycle lengths from consecutive cycle_logs
  const cycleHistory: { month: string; length: number }[] = [];
  if (cycleLogs && cycleLogs.length >= 2) {
    const sorted = [...cycleLogs].sort(
      (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
    );
    for (let i = 0; i < sorted.length - 1; i++) {
      const log1 = sorted[i];
      const log2 = sorted[i + 1];
      if (log1?.start_date && log2?.start_date) {
        const d1 = new Date(log1.start_date);
        const d2 = new Date(log2.start_date);
        const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays >= 15 && diffDays <= 60) {
          cycleHistory.push({
            month: d1.toLocaleDateString("en-US", { month: "short" }),
            length: diffDays,
          });
        }
      }
    }
  }

  // Compute symptom frequency count from symptom_logs
  const symptomCounts: Record<string, number> = {};
  (symptomLogs || []).forEach((log) => {
    (log.symptoms || []).forEach((sym: string) => {
      symptomCounts[sym] = (symptomCounts[sym] || 0) + 1;
    });
  });

  const symptomFrequency = Object.entries(symptomCounts).map(([name, count]) => ({
    name,
    count,
  }));

  const COLORS = ["#E5484D", "#8E4EC6", "#F59E0B", "#30A46C", "#6B3F5E", "#30A46C"];

  return (
    <div id="analytics" className="card p-5 glass space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Cycle Analytics</h2>
            <p className="text-xs text-ink-muted">Supabase historical analytics</p>
          </div>
        </div>

        <div className="flex items-center bg-surface-raised p-1 rounded-xl border border-border text-xs">
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              activeTab === "history"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Cycle Length
          </button>
          <button
            onClick={() => setActiveTab("symptoms")}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              activeTab === "symptoms"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Symptoms
          </button>
        </div>
      </div>

      {activeTab === "history" ? (
        cycleHistory.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-muted px-1">
              <span>Historical Cycles Recorded: <strong className="text-ink font-semibold">{cycleHistory.length}</strong></span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> Real Log Data
              </span>
            </div>

            <div className="h-48 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cycleHistory}>
                  <defs>
                    <linearGradient id="colorLength" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8A5079" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8A5079" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
                  <YAxis domain={[20, 45]} stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--surface))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "0.75rem",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="length"
                    stroke="#8A5079"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorLength)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center space-y-2">
            <AlertCircle className="h-8 w-8 text-ink-faint mx-auto" />
            <p className="text-sm font-semibold text-ink">No Cycle Analytics Available Yet</p>
            <p className="text-xs text-ink-muted max-w-xs mx-auto">
              Log at least 2 consecutive period start dates in Supabase to view historical cycle length trends.
            </p>
          </div>
        )
      ) : symptomFrequency.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-ink-muted px-1">
            <span>Symptom Frequency Distribution</span>
          </div>

          <div className="h-48 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={symptomFrequency}>
                <XAxis dataKey="name" stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
                <YAxis stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--surface))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {symptomFrequency.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="py-10 text-center space-y-2">
          <AlertCircle className="h-8 w-8 text-ink-faint mx-auto" />
          <p className="text-sm font-semibold text-ink">No Symptom Frequency Data Recorded Yet</p>
          <p className="text-xs text-ink-muted max-w-xs mx-auto">
            Use the &quot;Log Symptoms&quot; quick action to start tracking your daily physical symptoms.
          </p>
        </div>
      )}
    </div>
  );
}
