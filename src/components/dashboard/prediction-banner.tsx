"use client";
import { Calendar, Heart, ShieldCheck, TrendingUp, Sparkles } from "lucide-react";
import type { CycleStatus } from "@/types/dashboard";

interface PredictionBannerProps {
  status: CycleStatus;
}

export function PredictionBanner({ status }: PredictionBannerProps) {
  const { fertileWindow } = status;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Next Period Prediction Card */}
      <div className="card p-5 glass relative overflow-hidden flex flex-col justify-between group">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 text-plum-700 dark:text-plum-300">
            <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="text-xs uppercase font-mono tracking-wider font-semibold text-ink-muted">
              Next Period Prediction
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="h-3 w-3" />
            {status.confidenceScore}% High Confidence
          </span>
        </div>

        <div className="my-4">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-ink">
              {status.nextPeriodDays} Days
            </span>
            <span className="text-sm font-medium text-ink-muted">
              • Expected {status.nextPeriodDate}
            </span>
          </div>
          <p className="text-xs text-ink-muted mt-1.5 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-plum-500" />
            Estimated length: {status.periodLengthDays} days (Regular cycle trend)
          </p>
        </div>

        <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs text-ink-muted">
          <span>Based on last 6 cycles</span>
          <span className="text-plum-700 dark:text-plum-300 font-medium">Synced with Supabase</span>
        </div>
      </div>

      {/* Fertility Status Card */}
      <div className="card p-5 glass relative overflow-hidden flex flex-col justify-between group">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/40">
              <Heart className="h-5 w-5" />
            </div>
            <span className="text-xs uppercase font-mono tracking-wider font-semibold text-ink-muted">
              Fertility Status
            </span>
          </div>
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
            fertileWindow.isFertileNow 
              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300"
              : "bg-surface-raised text-ink-muted border-border"
          }`}>
            <Sparkles className="h-3 w-3" />
            {fertileWindow.chance} Conception Chance
          </span>
        </div>

        <div className="my-4">
          <div className="text-2xl font-display font-bold text-ink">
            {fertileWindow.isFertileNow ? "Fertile Window Active" : "Low Fertility Period"}
          </div>
          <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
            {fertileWindow.isFertileNow
              ? `Est. Ovulation Day ${fertileWindow.ovulationDay} • High probability window (${fertileWindow.startDate} - ${fertileWindow.endDate}).`
              : `Next fertile window expected in 10 days (${fertileWindow.startDate}).`}
          </p>
        </div>

        <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs text-ink-muted">
          <span>Ovulation Tracking: Active</span>
          <span className="text-amber-600 dark:text-amber-400 font-medium">BVT + Symptom Model</span>
        </div>
      </div>
    </div>
  );
}
