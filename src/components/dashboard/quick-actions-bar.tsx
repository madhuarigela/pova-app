"use client";
import { PlusCircle, Smile, FileText, Bot, Sparkles } from "lucide-react";

interface QuickActionsBarProps {
  onOpenLogModal: (tab?: "symptoms" | "mood" | "notes") => void;
  onOpenAIChat: () => void;
}

export function QuickActionsBar({ onOpenLogModal, onOpenAIChat }: QuickActionsBarProps) {
  const actions = [
    {
      id: "symptoms",
      title: "Log Symptoms",
      desc: "Flow, cramps, energy",
      icon: PlusCircle,
      color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 hover:bg-rose-500/20",
      onClick: () => onOpenLogModal("symptoms"),
    },
    {
      id: "mood",
      title: "Add Mood",
      desc: "Track emotions & energy",
      icon: Smile,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
      onClick: () => onOpenLogModal("mood"),
    },
    {
      id: "notes",
      title: "Add Notes",
      desc: "Journal daily thoughts",
      icon: FileText,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 hover:bg-purple-500/20",
      onClick: () => onOpenLogModal("notes"),
    },
    {
      id: "ai-chat",
      title: "Start AI Chat",
      desc: "Ask POVA Health Assistant",
      icon: Bot,
      color: "bg-plum-700/15 text-plum-700 dark:text-plum-300 border-plum-500/30 hover:bg-plum-700/25",
      badge: "AI Powered",
      onClick: onOpenAIChat,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-display font-semibold text-ink">Quick Actions</h2>
        <span className="text-xs text-ink-muted">Tap to log or chat</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              onClick={act.onClick}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between group relative overflow-hidden shadow-soft hover:shadow-md hover:scale-[1.02] ${act.color}`}
            >
              {act.badge && (
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono tracking-tighter bg-plum-700 text-white flex items-center gap-0.5 shadow-xs">
                  <Sparkles className="h-2.5 w-2.5" />
                  {act.badge}
                </span>
              )}
              <div className="p-2.5 rounded-xl bg-surface/80 w-fit mb-3 shadow-xs group-hover:scale-110 transition-transform">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-ink group-hover:text-plum-700 dark:group-hover:text-plum-300 transition-colors">
                  {act.title}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">{act.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
