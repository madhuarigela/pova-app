"use client";
import { scorePassword, STRENGTH_LABEL } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

const BAR_COLORS = ["bg-danger", "bg-danger", "bg-phase-ovulation", "bg-phase-follicular", "bg-success"];

export function PasswordStrength({ password }: { password: string }) {
  const score = scorePassword(password);
  if (!password) return null;

  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-border transition-colors duration-300",
              i < score && BAR_COLORS[score]
            )}
          />
        ))}
      </div>
      <p className="text-xs text-ink-faint">{STRENGTH_LABEL[score]}</p>
    </div>
  );
}
