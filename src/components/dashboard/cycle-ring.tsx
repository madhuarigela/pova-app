"use client";
import { motion } from "framer-motion";
import { Sparkles, Zap, Calendar } from "lucide-react";
import type { CycleStatus } from "@/types/dashboard";

interface CycleRingProps {
  status: CycleStatus | null;
  onOpenLogModal: () => void;
}

const DEFAULT_PHASE_STYLE = {
  stroke: "hsl(var(--phase-follicular))",
  bg: "bg-phase-follicular/10 border-phase-follicular/30",
  text: "text-emerald-700 dark:text-emerald-300",
  gradient: ["#30A46C", "#4CC38A"] as [string, string],
};

const PHASE_COLORS: Record<string, { stroke: string; bg: string; text: string; gradient: [string, string] }> = {
  menstrual: {
    stroke: "hsl(var(--phase-menstrual))",
    bg: "bg-phase-menstrual/10 border-phase-menstrual/30",
    text: "text-phase-menstrual",
    gradient: ["#E5484D", "#F76B15"],
  },
  follicular: DEFAULT_PHASE_STYLE,
  ovulation: {
    stroke: "hsl(var(--phase-ovulation))",
    bg: "bg-phase-ovulation/10 border-phase-ovulation/30",
    text: "text-amber-700 dark:text-amber-300",
    gradient: ["#F59E0B", "#FBBF24"],
  },
  luteal: {
    stroke: "hsl(var(--phase-luteal))",
    bg: "bg-phase-luteal/10 border-phase-luteal/30",
    text: "text-purple-700 dark:text-purple-300",
    gradient: ["#8E4EC6", "#B66FE8"],
  },
};

export function CycleRing({ status, onOpenLogModal }: CycleRingProps) {
  const size = 260;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  if (!status) {
    return (
      <div className="card glass p-6 flex flex-col items-center justify-center text-center relative overflow-hidden space-y-4">
        <div className="p-4 rounded-full bg-plum-100 dark:bg-plum-900/50 text-plum-700 dark:text-plum-300">
          <Calendar className="h-10 w-10" />
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-ink">No Cycle Data Yet</h3>
          <p className="text-sm text-ink-muted max-w-xs mt-1">
            Complete onboarding or log your period start date to activate live cycle day calculations.
          </p>
        </div>
        <button
          onClick={onOpenLogModal}
          className="px-6 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-900 text-white font-medium text-sm shadow-md transition-all flex items-center gap-2"
        >
          <Zap className="h-4 w-4 text-amber-300" />
          Log Period Start Date
        </button>
      </div>
    );
  }

  const progress = status.currentDay / status.totalDays;
  const strokeDashoffset = circumference - progress * circumference;
  const phaseStyle = PHASE_COLORS[status.phase] ?? DEFAULT_PHASE_STYLE;

  return (
    <div className="card glass p-6 flex flex-col items-center justify-center text-center relative overflow-hidden group">
      {/* Dynamic Background Glow */}
      <div 
        className="absolute -inset-1 opacity-20 blur-3xl pointer-events-none transition-all duration-700 group-hover:opacity-30"
        style={{
          background: `radial-gradient(circle at center, ${phaseStyle.stroke}, transparent 70%)`
        }}
      />

      {/* SVG Ring Container */}
      <div className="relative my-2" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <defs>
            <linearGradient id="phaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={phaseStyle.gradient[0]} />
              <stop offset="100%" stopColor={phaseStyle.gradient[1]} />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-border/60"
          />

          {/* Animated Progress Ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#phaseGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs uppercase font-mono tracking-widest text-ink-muted">
            Cycle Day
          </span>
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-5xl font-display font-extrabold text-ink tracking-tight">
              {status.currentDay}
            </span>
            <span className="text-lg font-medium text-ink-muted">
              /{status.totalDays}
            </span>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${phaseStyle.bg} ${phaseStyle.text}`}>
            <Sparkles className="h-3 w-3" />
            {status.phaseName}
          </span>
        </div>
      </div>

      {/* Description & Action */}
      <p className="text-sm text-ink-muted max-w-sm mt-3 leading-relaxed">
        {status.phaseDescription}
      </p>

      <button
        onClick={onOpenLogModal}
        className="mt-5 w-full sm:w-auto px-6 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-900 text-white font-medium text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02]"
      >
        <Zap className="h-4 w-4 text-amber-300" />
        Log Daily Entry
      </button>
    </div>
  );
}
