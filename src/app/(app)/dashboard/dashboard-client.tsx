"use client";
import { useState, useEffect } from "react";
import { HeaderNav } from "@/components/navigation/header-nav";
import { CycleRing } from "@/components/dashboard/cycle-ring";
import { PredictionBanner } from "@/components/dashboard/prediction-banner";
import { QuickActionsBar } from "@/components/dashboard/quick-actions-bar";
import { CycleCalendar } from "@/components/dashboard/cycle-calendar";
import { CycleAnalytics } from "@/components/dashboard/cycle-analytics";
import { AIInsightCard } from "@/components/dashboard/ai-insight-card";
import { HealthRemindersCard } from "@/components/dashboard/health-reminders-card";
import { RecentActivityTimeline } from "@/components/dashboard/recent-activity-timeline";
import { LogSymptomsModal } from "@/components/dashboard/modals/log-symptoms-modal";
import { AIChatModal } from "@/components/dashboard/modals/ai-chat-modal";
import { readTracker, saveSymptoms, clearTracker } from "@/lib/local-tracker";
import Link from "next/link";
import { calculateCycleMetrics } from "@/lib/cycle-calculator";
import type { CycleStatus, RecentActivity } from "@/types/dashboard";

import type { Database } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type CycleLogRow = Database["public"]["Tables"]["cycle_logs"]["Row"];
type SymptomLogRow = Database["public"]["Tables"]["symptom_logs"]["Row"];

export function DashboardClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Database Data States
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [cycleLogs, setCycleLogs] = useState<CycleLogRow[]>([]);
  const [symptomLogs, setSymptomLogs] = useState<SymptomLogRow[]>([]);
  const [cycleStatus, setCycleStatus] = useState<CycleStatus | null>(null);

  // Modal controls
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalTab, setLogModalTab] = useState<"symptoms" | "mood" | "notes">("symptoms");
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);

  const fetchAllDashboardData = () => {
    setLoading(true);
    setError(null);
    try {
      const data = readTracker();
      setProfile(data.profile);
      setCycleLogs(data.cycleLogs);
      setSymptomLogs(data.symptomLogs);
      setCycleStatus(calculateCycleMetrics(data.profile, data.cycleLogs));
    } catch {
      setError("Unable to read data. Check your browser storage permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllDashboardData(); }, []);
  const userName = profile?.name || "";

  const handleOpenLogModal = (tab: "symptoms" | "mood" | "notes" = "symptoms") => {
    setLogModalTab(tab);
    setLogModalOpen(true);
  };

  const handleOpenAIChat = (initialPrompt?: string) => {
    setAiInitialPrompt(initialPrompt);
    setAiChatOpen(true);
  };

  const handleSaveLog = async (logData: {
    flow?: string;
    painLevel: number;
    energyLevel: number;
    symptoms: string[];
    mood?: string;
    notes?: string;
  }) => {
    try {
      saveSymptoms(logData);
      fetchAllDashboardData();
    } catch {
      window.alert("Unable to save the entry. Check your browser storage permissions.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-base flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 border-4 border-plum-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-ink-muted text-sm font-medium">Loading your local cycle history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-dvh bg-base flex items-center justify-center p-4">
        <div className="max-w-md w-full card p-6 text-center space-y-4">
          <h2 className="text-lg font-bold text-danger">Error Loading Dashboard</h2>
          <p className="text-sm text-ink-muted">{error}</p>
          <button
            onClick={fetchAllDashboardData}
            className="px-4 py-2 rounded-xl bg-plum-700 text-white font-medium text-xs hover:bg-plum-900 transition"
          >
            Retry Fetching Data
          </button>
        </div>
      </div>
    );
  }

  // Convert symptom logs into recent activity feed
  const recentActivities: RecentActivity[] = (symptomLogs || []).slice(0, 5).map((s) => ({
    id: s.id,
    title: `Logged ${s.symptoms?.join(", ") || "symptom entry"} (Energy ${s.energy_level || "-"}/5)`,
    timestamp: s.log_date,
    type: "symptom",
  }));

  return (
    <div className="min-h-dvh bg-base flex flex-col">
      {/* Top Header Navigation */}
      <HeaderNav userName={userName} phaseName={cycleStatus?.phaseName} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Greeting Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-plum-700 via-plum-800 to-plum-900 text-white p-6 sm:p-8 rounded-3xl shadow-soft relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          
          <div className="space-y-1 relative z-10">
            <span className="text-xs uppercase font-mono tracking-widest text-plum-200">
              Personalized Dashboard
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
              {userName ? `Hello, ${userName} 👋` : "Welcome 👋"}
            </h1>
            <p className="text-sm text-plum-100/90 max-w-lg">
              {cycleStatus ? (
                <>You are on <strong className="font-semibold text-white">Day {cycleStatus.currentDay}</strong> of your {cycleStatus.totalDays}-day cycle ({cycleStatus.phaseName}).</>
              ) : (
                <>Log your first period start date to calculate your estimated cycle metrics.</>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <Link href="/onboarding" className="px-5 py-3 rounded-2xl bg-white/15 text-white border border-white/30 font-semibold text-sm">Log period / Edit cycle</Link>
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
            <CycleCalendar cycleLogs={cycleLogs} symptomLogs={symptomLogs} />
            <CycleAnalytics cycleLogs={cycleLogs} symptomLogs={symptomLogs} />
            <RecentActivityTimeline activities={recentActivities} />
          </div>

          {/* Right Column: AI Assistant, Care Circle, Health Reminders */}
          <div className="lg:col-span-5 space-y-6">
            <AIInsightCard phase={cycleStatus?.phase} onOpenAIChat={handleOpenAIChat} />
            
            <HealthRemindersCard preferences={profile?.health_preferences} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-xs text-ink-muted bg-surface/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>POVA • Your records stay in this browser. Anyone with access to this browser may view them.</span>
          <div className="flex items-center gap-4 text-ink-faint">
            <button className="hover:text-ink" onClick={() => {
              if (window.confirm("Delete all local cycle and symptom data from this browser?")) {
                try { clearTracker(); fetchAllDashboardData(); } catch { window.alert("Unable to clear browser storage."); }
              }
            }}>Clear local data</button>
            <span>•</span>
            <span>Estimates only; not contraception or medical advice.</span>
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
