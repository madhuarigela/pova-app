"use client";
import { useState } from "react";
import { Shield, Check, Copy, HeartHandshake, UserPlus } from "lucide-react";
import type { CareCircleMember } from "@/types/dashboard";

interface CareCircleCardProps {
  members?: CareCircleMember[];
}

export function CareCircleCard({ members = [] }: CareCircleCardProps) {
  const [copied, setCopied] = useState(false);
  const inviteCode = "POVA-CARE-INVITE";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="care-circle" className="card p-5 glass space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Care Circle</h2>
            <p className="text-xs text-ink-muted">Private partner & doctor sharing</p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
          <Shield className="h-3 w-3" />
          Encrypted
        </span>
      </div>

      {/* Invite Code Box */}
      <div className="p-3 rounded-xl bg-surface-raised border border-border flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-wider text-ink-muted block">
            Share Invite Code
          </span>
          <span className="font-mono font-bold text-ink text-sm">{inviteCode}</span>
        </div>
        <button
          onClick={handleCopy}
          className="px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold text-ink hover:bg-plum-50 dark:hover:bg-plum-900/40 transition flex items-center gap-1.5"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-ink-muted" />}
          <span>{copied ? "Copied" : "Copy Code"}</span>
        </button>
      </div>

      {/* Member List or Empty State */}
      {members.length > 0 ? (
        <div className="space-y-2">
          <span className="text-xs font-semibold text-ink block">Connected Members ({members.length})</span>
          {members.map((m) => (
            <div key={m.id} className="p-3 rounded-xl bg-surface border border-border/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-plum-100 dark:bg-plum-900/50 text-plum-700 dark:text-plum-300 flex items-center justify-center font-bold text-xs">
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">{m.name}</p>
                  <p className="text-[10px] text-ink-muted">{m.role} • {m.sharingActive ? "Sharing Active" : "Pending"}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center space-y-2 border border-dashed border-border rounded-xl p-4">
          <UserPlus className="h-6 w-6 text-ink-faint mx-auto" />
          <p className="text-xs font-semibold text-ink">No Care Circle Members Added Yet</p>
          <p className="text-[11px] text-ink-muted max-w-xs mx-auto">
            Share your private code to securely connect a partner, caregiver, or healthcare provider.
          </p>
        </div>
      )}
    </div>
  );
}
