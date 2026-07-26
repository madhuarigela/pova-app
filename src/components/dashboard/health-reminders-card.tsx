"use client";
import { useState } from "react";
import { CheckCircle2, Circle, Bell, Sparkles } from "lucide-react";

interface HealthRemindersCardProps {
  preferences?: string[] | null;
}

export function HealthRemindersCard({ preferences }: HealthRemindersCardProps) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const userGoals = preferences || [];

  const toggleGoal = (goal: string) => {
    setCompleted((prev) => ({ ...prev, [goal]: !prev[goal] }));
  };

  const completedCount = userGoals.filter((g) => completed[g]).length;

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
            <p className="text-xs text-ink-muted">
              {userGoals.length > 0 ? `${completedCount} of ${userGoals.length} completed` : "Supabase Profile Preferences"}
            </p>
          </div>
        </div>

        {userGoals.length > 0 && (
          <div className="w-24 bg-surface-raised h-2 rounded-full overflow-hidden border border-border">
            <div
              className="bg-plum-700 h-full transition-all duration-500"
              style={{ width: `${(completedCount / userGoals.length) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Reminder Checklist or Empty State */}
      {userGoals.length > 0 ? (
        <div className="space-y-2">
          {userGoals.map((goal) => {
            const isDone = !!completed[goal];
            return (
              <button
                key={goal}
                onClick={() => toggleGoal(goal)}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                  isDone
                    ? "bg-surface-raised/60 border-border text-ink-muted line-through"
                    : "bg-surface border-border/80 text-ink hover:border-plum-300 shadow-xs"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-surface-raised border border-border text-plum-700 dark:text-plum-300">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold">{goal}</span>
                </div>

                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-ink-faint shrink-0 hover:text-plum-500 transition-colors" />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="py-6 text-center space-y-2 border border-dashed border-border rounded-xl p-4">
          <Bell className="h-6 w-6 text-ink-faint mx-auto" />
          <p className="text-xs font-semibold text-ink">No Health Goals Configured</p>
          <p className="text-[11px] text-ink-muted max-w-xs mx-auto">
            Complete onboarding to configure personalized daily tracking goals and reminders.
          </p>
        </div>
      )}
    </div>
  );
}
