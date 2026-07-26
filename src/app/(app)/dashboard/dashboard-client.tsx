"use client";
import { useState } from "react";
import { HeaderNav } from "@/components/navigation/header-nav";
import { CycleRing } from "@/components/dashboard/cycle-ring";
import { PredictionBanner } from "@/components/dashboard/prediction-banner";
import { QuickActionsBar } from "@/components/dashboard/quick-actions-bar";
import { CycleCalendar } from "@/components/dashboard/cycle-calendar";
import { CycleAnalytics } from "@/components/dashboard/cycle-analytics";
import { AIInsightCard } from "@/components/dashboard/ai-insight-card";
import { CareCircleCard } from "@/components/dashboard/care-circle-card";
import { HealthRemindersCard } from "@/components/dashboard/health-reminders-card";
import { RecentActivityTimeline } from "@/components/dashboard/recent-activity-timeline";
import { LogSymptomsModal } from "@/components/dashboard/modals/log-symptoms-modal";
import { AIChatModal } from "@/components/dashboard/modals/ai-chat-modal";
import type { User } from "@supabase/supabase-js";
import type { CycleStatus, RecentActivity } from "@/types/dashboard";

interface DashboardClientProps {
  user: User | null;
}

const INITIAL_CYCLE_STATUS: CycleStatus = {
  currentDay: 14,
  totalDays: 28,
  phase: "follicular",
  phaseName: "Follicular Phase",
  phaseDescription: "Estrogen levels are rising. Energy and focus are naturally increasing — great time for active pursuits.",
  nextPeriodDays: 14,
  nextPeriodDate: "Aug 9, 2026",
  periodLengthDays: 5,
  confidenceScore: 94,
  fertileWindow: {
    isFertileNow: true,
    chance: "High",
    ovulationDay: 14,
    startDate: "Jul 24",
    endDate: "Jul 28",
  },
};

const INITIAL_ACTIVITIES: RecentActivity[] = [
  { id: "1", title: "Logged mild cramps & energy level (4/5)", timestamp: "Today, 10:30 AM", type: "symptom" },
  { id: "2", title: "Recorded mood: Calm & Focused", timestamp: "Yesterday, 8:15 PM", type: "mood" },
  { id: "3", title: "POVA Health AI synced follicular insights", timestamp: "Jul 24, 9:00 AM", type: "ai" },
];

export function DashboardClient({ user }: DashboardClientProps) {
  const [cycleStatus] = useState<CycleStatus>(INITIAL_CYCLE_STATUS);
  const [activities, setActivities] = useState<RecentActivity[]>(INITIAL_ACTIVITIES);

  // Modal controls
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalTab, setLogModalTab] = useState<"symptoms" | "mood" | "notes">("symptoms");
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);

  const userName = user?.user_metadata?.name || user?.email?.split("@")[0] || "Friend";

  const handleOpenLogModal = (tab: "symptoms" | "mood" | "notes" = "symptoms") => {
    setLogModalTab(tab);
    setLogModalOpen(true);
  };

  const handleOpenAIChat = (initialPrompt?: string) => {
    setAiInitialPrompt(initialPrompt);
    setAiChatOpen(true);
  };

  const handleSaveLog = (logData: {
    flow?: string;
    painLevel: number;
    energyLevel: number;
    symptoms: string[];
    mood?: string;
    notes?: string;
  }) => {
    const newActivity: RecentActivity = {
      id: Date.now().toString(),
      title: `Logged ${logData.symptoms.join(", ") || "daily entry"} (Energy ${logData.energyLevel}/5)`,
      timestamp: "Just now",
      type: "symptom",
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  return (
    <div className="min-h-dvh bg-base flex flex-col">
      {/* Top Header Navigation */}
      <HeaderNav user={user} userName={userName} phaseName={cycleStatus.phaseName} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Greeting Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-plum-700 via-plum-800 to-plum-900 text-white p-6 sm:p-8 rounded-3xl shadow-soft relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-xs uppercase font-mono tracking-widest text-plum-200">
              Welcome Back
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
              Hello, {userName} 👋
            </h1>
            <p className="text-sm text-plum-100/90 max-w-lg">
              You are on <strong className="font-semibold text-white">Day 14</strong> of your 28-day cycle ({cycleStatus.phaseName}).
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <button
              onClick={() => handleOpenLogModal("symptoms")}
              className="px-5 py-3 rounded-2xl bg-white text-plum-900 hover:bg-plum-50 font-semibold text-sm shadow-md transition-all hover:scale-105"
            >
              Log Today&apos;s Symptoms
            </button>
          </div>
        </div>

        {/* Hero Section: Cycle Ring Visualizer + Prediction Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Cycle Ring Hero */}
          <div className="lg:col-span-5">
            <CycleRing status={cycleStatus} onOpenLogModal={() => handleOpenLogModal("symptoms")} />
          </div>

          {/* Prediction & Fertility Banner */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <PredictionBanner status={cycleStatus} />
          </div>
        </div>

        {/* Quick Actions Bar */}
        <QuickActionsBar
          onOpenLogModal={handleOpenLogModal}
          onOpenAIChat={() => handleOpenAIChat()}
        />

        {/* Two-column Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Calendar & Analytics */}
          <div className="lg:col-span-7 space-y-6">
            <CycleCalendar />
            <CycleAnalytics />
            <RecentActivityTimeline activities={activities} />
          </div>

          {/* Right Column: AI Assistant, Care Circle, Health Reminders */}
          <div className="lg:col-span-5 space-y-6">
            <AIInsightCard phase={cycleStatus.phase} onOpenAIChat={handleOpenAIChat} />
            <CareCircleCard />
            <HealthRemindersCard />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-xs text-ink-muted bg-surface/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 POVA Health & Cycle Tracking. Encrypted & HIPAA Compliant.</span>
          <div className="flex items-center gap-4 text-ink-faint">
            <a href="#" className="hover:text-ink">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-ink">Terms of Service</a>
            <span>•</span>
            <a href="#" className="hover:text-ink">Medical Disclaimer</a>
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      <LogSymptomsModal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        onSaveLog={handleSaveLog}
        initialTab={logModalTab}
      />

      <AIChatModal
        isOpen={aiChatOpen}
        onClose={() => setAiChatOpen(false)}
        initialPrompt={aiInitialPrompt}
      />
    </div>
  );
}
