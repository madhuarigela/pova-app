"use client";
import { Bot, Sparkles, ArrowRight, Zap, Coffee } from "lucide-react";
import type { CyclePhase } from "@/types/dashboard";

interface AIInsightCardProps {
  phase: CyclePhase;
  onOpenAIChat: (initialPrompt?: string) => void;
}

const PHASE_INSIGHTS: Record<CyclePhase, {
  title: string;
  advice: string;
  nutrition: string;
  fitness: string;
  prompts: string[];
}> = {
  follicular: {
    title: "Rising Estrogen & High Energy Phase",
    advice: "Your energy levels are building steadily as estrogen rises. This is the optimal window for new projects, skill-building, and high-intensity workouts.",
    nutrition: "Focus on lean proteins, fermented foods (kimchi, yogurt), and antioxidant-rich berries to support liver estrogen metabolism.",
    fitness: "High-intensity interval training (HIIT), strength training, or dynamic dance workouts.",
    prompts: [
      "What foods best support follicular phase energy?",
      "Can I do intense workouts today?",
      "Explain how rising estrogen affects my focus.",
    ],
  },
  ovulation: {
    title: "Peak Energy & Fertile Window",
    advice: "Estrogen and Luteinizing Hormone peak. Confidence and social communication peak naturally around ovulation.",
    nutrition: "Hydrate heavily! Incorporate fiber-rich greens, avocado, and zinc-rich seeds (pumpkin, sesame).",
    fitness: "Peak physical power — heavy lifting, sprint sessions, or group sports.",
    prompts: [
      "How to track ovulation symptoms accurately?",
      "What are key fertile window indicators?",
      "Why do I feel more energetic right now?",
    ],
  },
  luteal: {
    title: "Progesterone Dominant & Slowing Down Phase",
    advice: "Progesterone rises, warming body temperature and calming metabolic rate. Prioritize restful sleep and gentle movement.",
    nutrition: "Magnesium-rich foods (dark chocolate, spinach, almonds) and complex carbs (sweet potato, oats) to balance mood.",
    fitness: "Pilates, steady-state walking, yoga, or mobility training.",
    prompts: [
      "How can I manage luteal phase cravings?",
      "Why am I feeling slightly fatigued today?",
      "Best sleep routine for progesterone phase?",
    ],
  },
  menstrual: {
    title: "Rest & Renewal Phase",
    advice: "Estrogen and progesterone are at baseline levels. Rest, hydrate, and take time for restorative self-care.",
    nutrition: "Iron-rich foods (lentils, grass-fed beef), vitamin C for absorption, and warming ginger tea.",
    fitness: "Gentle restorative stretching, light walks, or rest days.",
    prompts: [
      "Natural remedies to relieve menstrual cramps?",
      "Best herbal teas for menstrual comfort?",
      "How to optimize iron absorption during period?",
    ],
  },
};

export function AIInsightCard({ phase, onOpenAIChat }: AIInsightCardProps) {
  const insight = PHASE_INSIGHTS[phase] || PHASE_INSIGHTS.follicular;

  return (
    <div className="card p-5 glass relative overflow-hidden bg-gradient-to-br from-plum-900/10 via-surface to-surface border-plum-500/30 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2.5 rounded-xl bg-plum-700 text-white shadow-md">
            <Bot className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-display font-semibold text-ink text-base">POVA Health AI</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-plum-100 dark:bg-plum-900/60 text-plum-700 dark:text-plum-300">
                Phase Sync
              </span>
            </div>
            <p className="text-xs text-ink-muted">{insight.title}</p>
          </div>
        </div>

        <button
          onClick={() => onOpenAIChat()}
          className="p-2 rounded-xl text-plum-700 dark:text-plum-300 hover:bg-plum-50 dark:hover:bg-plum-900/40 transition flex items-center gap-1 text-xs font-semibold"
        >
          <span>Chat</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main Insight Text */}
      <p className="text-sm text-ink leading-relaxed">
        {insight.advice}
      </p>

      {/* Quick Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="p-3 rounded-xl bg-surface-raised border border-border/60 flex items-start gap-2">
          <Coffee className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-ink block">Nutrition Focus</span>
            <span className="text-ink-muted text-[11px] leading-tight">{insight.nutrition}</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-surface-raised border border-border/60 flex items-start gap-2">
          <Zap className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-ink block">Recommended Movement</span>
            <span className="text-ink-muted text-[11px] leading-tight">{insight.fitness}</span>
          </div>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="pt-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-ink-muted block mb-2">
          Ask POVA AI
        </span>
        <div className="flex flex-wrap gap-2">
          {insight.prompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onOpenAIChat(prompt)}
              className="px-3 py-1.5 rounded-xl bg-plum-50 dark:bg-plum-900/30 text-plum-700 dark:text-plum-300 border border-plum-200 dark:border-plum-800 text-xs font-medium hover:bg-plum-100 dark:hover:bg-plum-900/60 transition text-left flex items-center gap-1.5"
            >
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
