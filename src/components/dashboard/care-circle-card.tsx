"use client";
import { useState } from "react";
import { Shield, Check, Copy, HeartHandshake } from "lucide-react";
import type { CareCircleMember } from "@/types/dashboard";

const MOCK_MEMBERS: CareCircleMember[] = [
  { id: "1", name: "Alex (Partner)", role: "Partner", sharingActive: true },
  { id: "2", name: "Dr. Sarah Lin (OB-GYN)", role: "Doctor", sharingActive: false },
];

export function CareCircleCard() {
  const [members, setMembers] = useState<CareCircleMember[]>(MOCK_MEMBERS);
  const [copied, setCopied] = useState(false);
  const inviteCode = "POVA-8821-CARE";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSharing = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, sharingActive: !m.sharingActive } : m))
    );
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
            Partner Invite Code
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

      {/* Member List */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-ink block">Connected Members ({members.length})</span>
        {members.map((m) => (
          <div key={m.id} className="p-3 rounded-xl bg-surface border border-border/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-plum-100 dark:bg-plum-900/50 text-plum-700 dark:text-plum-300 flex items-center justify-center font-bold text-xs">
                {m.name.charAt(0)}
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">{m.name}</p>
                <p className="text-[10px] text-ink-muted">{m.role} • {m.sharingActive ? "Live Sync Active" : "Paused"}</p>
              </div>
            </div>

            <button
              onClick={() => toggleSharing(m.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                m.sharingActive
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300"
                  : "bg-surface-raised text-ink-muted border-border"
              }`}
            >
              {m.sharingActive ? "Sharing On" : "Sharing Off"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
