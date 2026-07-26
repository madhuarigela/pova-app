"use client";
import { useState } from "react";
import { TrendingUp, BarChart2 } from "lucide-react";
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

const CYCLE_HISTORY = [
  { month: "Feb", length: 29, flowDays: 5, phase: "Regular" },
  { month: "Mar", length: 28, flowDays: 4, phase: "Regular" },
  { month: "Apr", length: 27, flowDays: 5, phase: "Regular" },
  { month: "May", length: 28, flowDays: 4, phase: "Regular" },
  { month: "Jun", length: 29, flowDays: 5, phase: "Regular" },
  { month: "Jul", length: 28, flowDays: 4, phase: "Current" },
];

const SYMPTOM_FREQUENCY = [
  { name: "Cramps", count: 8, color: "#E5484D" },
  { name: "Fatigue", count: 6, color: "#8E4EC6" },
  { name: "Bloating", count: 5, color: "#F59E0B" },
  { name: "Mood Shifts", count: 4, color: "#30A46C" },
  { name: "Headache", count: 3, color: "#6B3F5E" },
];

export function CycleAnalytics() {
  const [activeTab, setActiveTab] = useState<"history" | "symptoms">("history");

  return (
    <div id="analytics" className="card p-5 glass space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Cycle Analytics</h2>
            <p className="text-xs text-ink-muted">6-month trend & symptom frequency</p>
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
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-ink-muted px-1">
            <span>Average Cycle: <strong className="text-ink font-semibold">28.3 Days</strong></span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> High Regularity (98%)
            </span>
          </div>

          <div className="h-48 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CYCLE_HISTORY}>
                <defs>
                  <linearGradient id="colorLength" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8A5079" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8A5079" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
                <YAxis domain={[24, 32]} stroke="hsl(var(--ink-faint))" fontSize={11} tickLine={false} />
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
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-ink-muted px-1">
            <span>Most Frequent Symptoms (Last 30 Days)</span>
          </div>

          <div className="h-48 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SYMPTOM_FREQUENCY}>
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
                  {SYMPTOM_FREQUENCY.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
