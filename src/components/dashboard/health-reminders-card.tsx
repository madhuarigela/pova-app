"use client";
import { useState } from "react";
import { CheckCircle2, Circle, Droplet, Pill, Moon, Bell } from "lucide-react";
import type { HealthReminder } from "@/types/dashboard";

const INITIAL_REMINDERS: HealthReminder[] = [
  { id: "1", title: "Daily Hydration Goal (2.5 L)", category: "Hydration", time: "Throughout day", completed: true },
  { id: "2", title: "Magnesium & Vitamin D3", category: "Supplement", time: "8:00 PM", completed: false },
  { id: "3", title: "8 Hours Sleep Goal", category: "Sleep", time: "10:30 PM", completed: false },
  { id: "4", title: "Log Evening Symptoms", category: "Cycle", time: "9:00 PM", completed: false },
];

export function HealthRemindersCard() {
  const [reminders, setReminders] = useState<HealthReminder[]>(INITIAL_REMINDERS);

  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const getCategoryIcon = (cat: HealthReminder["category"]) => {
    switch (cat) {
      case "Hydration": return <Droplet className="h-4 w-4 text-sky-500" />;
      case "Supplement": return <Pill className="h-4 w-4 text-purple-500" />;
      case "Sleep": return <Moon className="h-4 w-4 text-indigo-500" />;
      default: return <Bell className="h-4 w-4 text-plum-500" />;
    }
  };

  const completedCount = reminders.filter((r) => r.completed).length;

  return (
    <div className="card p-5 glass space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Daily Health Goals</h2>
            <p className="text-xs text-ink-muted">{completedCount} of {reminders.length} completed</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-24 bg-surface-raised h-2 rounded-full overflow-hidden border border-border">
          <div
            className="bg-plum-700 h-full transition-all duration-500"
            style={{ width: `${(completedCount / reminders.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Reminder Checklist */}
      <div className="space-y-2">
        {reminders.map((r) => (
          <button
            key={r.id}
            onClick={() => toggleReminder(r.id)}
            className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
              r.completed
                ? "bg-surface-raised/60 border-border text-ink-muted line-through"
                : "bg-surface border-border/80 text-ink hover:border-plum-300 shadow-xs"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-surface-raised border border-border">
                {getCategoryIcon(r.category)}
              </div>
              <div>
                <p className="text-xs font-semibold">{r.title}</p>
                {r.time && <p className="text-[10px] text-ink-faint">{r.time}</p>}
              </div>
            </div>

            {r.completed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-ink-faint shrink-0 hover:text-plum-500 transition-colors" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
