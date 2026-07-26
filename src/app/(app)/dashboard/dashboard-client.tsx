"use client";
import { useState, useEffect } from "react";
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
import { createClient } from "@/lib/supabase/client";
import { calculateCycleMetrics } from "@/lib/cycle-calculator";
import type { User } from "@supabase/supabase-js";
import type { CycleStatus, RecentActivity, CareCircleMember } from "@/types/dashboard";

import type { Database } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type CycleLogRow = Database["public"]["Tables"]["cycle_logs"]["Row"];
type SymptomLogRow = Database["public"]["Tables"]["symptom_logs"]["Row"];
type CareCircleRow = Database["public"]["Tables"]["care_circle_members"]["Row"];

interface DashboardClientProps {
  user: User | null;
}

export function DashboardClient({ user }: DashboardClientProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Database Data States
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [cycleLogs, setCycleLogs] = useState<CycleLogRow[]>([]);
  const [symptomLogs, setSymptomLogs] = useState<SymptomLogRow[]>([]);
  const [careCircleMembers, setCareCircleMembers] = useState<CareCircleMember[]>([]);
  const [cycleStatus, setCycleStatus] = useState<CycleStatus | null>(null);

  // Modal controls
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalTab, setLogModalTab] = useState<"symptoms" | "mood" | "notes">("symptoms");
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);

  const fetchAllDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const currentUser = user || (await supabase.auth.getUser()).data.user;

      if (!currentUser) {
        setLoading(false);
        return;
      }

      // Fetch Profile
      const { data: prof, error: profErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profErr) throw profErr;
      setProfile(prof as ProfileRow | null);

      // Fetch Cycle Logs
      const { data: logs, error: logsErr } = await supabase
        .from("cycle_logs")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("start_date", { ascending: false });

      if (logsErr) throw logsErr;
      setCycleLogs((logs as CycleLogRow[]) || []);

      // Fetch Symptom Logs
      const { data: symptoms, error: sympErr } = await supabase
        .from("symptom_logs")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("log_date", { ascending: false });

      if (sympErr) throw sympErr;
      setSymptomLogs((symptoms as SymptomLogRow[]) || []);

      // Fetch Care Circle Members
      const { data: members, error: memErr } = await supabase
        .from("care_circle_members")
        .select("*")
        .eq("owner_id", currentUser.id);

      if (memErr) throw memErr;
      setCareCircleMembers(
        ((members as CareCircleRow[]) || []).map((m) => ({
          id: m.id,
          name: m.invited_email,
          role: "Partner",
          sharingActive: m.status === "accepted",
        }))
      );

      // Calculate real cycle status
      const computedStatus = calculateCycleMetrics(prof as ProfileRow | null, (logs as CycleLogRow[]) || []);
      setCycleStatus(computedStatus);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dashboard data from Supabase.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const userName = profile?.name || user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "";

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
    if (!user) return;
    const supabase = createClient();
    const todayStr = new Date().toISOString().split("T")[0] || "";

    const payload: Database["public"]["Tables"]["symptom_logs"]["Insert"] = {
      user_id: user.id,
      log_date: todayStr,
      symptoms: logData.symptoms,
      mood: logData.mood || null,
      energy_level: logData.energyLevel,
      notes: logData.notes || null,
    };

    // 1. Upsert into symptom_logs
    await supabase.from("symptom_logs").upsert(payload);

    // 2. Refresh data
    await fetchAllDashboardData();
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-base flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 border-4 border-plum-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-ink-muted text-sm font-medium">Loading your real cycle parameters from Supabase...</p>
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
      <HeaderNav user={user} userName={userName} phaseName={cycleStatus?.phaseName} />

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
                <>Log your first period start date to calculate your live cycle metrics.</>
              )}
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
            <CycleCalendar cycleLogs={cycleLogs} symptomLogs={symptomLogs} />
            <CycleAnalytics cycleLogs={cycleLogs} symptomLogs={symptomLogs} />
            <RecentActivityTimeline activities={recentActivities} />
          </div>

          {/* Right Column: AI Assistant, Care Circle, Health Reminders */}
          <div className="lg:col-span-5 space-y-6">
            <AIInsightCard phase={cycleStatus?.phase} onOpenAIChat={handleOpenAIChat} />
            <CareCircleCard members={careCircleMembers} />
            <HealthRemindersCard preferences={profile?.health_preferences} />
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
