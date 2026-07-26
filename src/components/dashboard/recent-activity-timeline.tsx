"use client";
import { Activity, Smile, FileText, RefreshCw, Sparkles } from "lucide-react";
import type { RecentActivity } from "@/types/dashboard";

interface RecentActivityTimelineProps {
  activities: RecentActivity[];
}

export function RecentActivityTimeline({ activities }: RecentActivityTimelineProps) {
  const getActivityIcon = (type: RecentActivity["type"]) => {
    switch (type) {
      case "symptom":
        return <Activity className="h-4 w-4 text-rose-500" />;
      case "mood":
        return <Smile className="h-4 w-4 text-amber-500" />;
      case "note":
        return <FileText className="h-4 w-4 text-purple-500" />;
      case "ai":
        return <Sparkles className="h-4 w-4 text-plum-500" />;
      default:
        return <RefreshCw className="h-4 w-4 text-sky-500" />;
    }
  };

  return (
    <div className="card p-5 glass space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Recent Activity</h2>
            <p className="text-xs text-ink-muted">Logged logs & updates</p>
          </div>
        </div>
        <span className="text-xs text-ink-faint">Auto-saved</span>
      </div>

      {/* Timeline Feed */}
      <div className="relative pl-4 border-l-2 border-border/80 space-y-4">
        {activities.map((item) => (
          <div key={item.id} className="relative group">
            {/* Timeline Dot */}
            <div className="absolute -left-[23px] top-0.5 p-1 rounded-full bg-surface border border-border shadow-xs group-hover:scale-110 transition-transform">
              {getActivityIcon(item.type)}
            </div>

            {/* Event Item */}
            <div className="p-3 rounded-xl bg-surface border border-border/70 shadow-xs hover:border-plum-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">{item.title}</span>
                <span className="text-[10px] text-ink-faint font-mono">{item.timestamp}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
