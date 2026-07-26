"use client";
import { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Bell, 
  Menu, 
  X 
} from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import type { User } from "@supabase/supabase-js";

interface HeaderNavProps {
  user: User | null;
  userName?: string;
  phaseName?: string;
}

export function HeaderNav({ user, userName, phaseName = "Follicular Phase" }: HeaderNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const displayName = userName || user?.user_metadata?.name || user?.email?.split("@")[0] || "User";

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-surface/80 border-b border-border/60 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Tag */}
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-plum-700 to-plum-500 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-semibold text-lg leading-none tracking-tight text-ink">
                POVA
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-ink-muted">
                Health & Cycle
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-ink-muted">
            <Link href="/dashboard" className="px-3 py-1.5 rounded-lg text-ink bg-plum-50 dark:bg-plum-900/30 font-semibold transition">
              Dashboard
            </Link>
            <a href="#calendar" className="px-3 py-1.5 rounded-lg hover:text-ink hover:bg-surface-raised transition">
              Calendar
            </a>
            <a href="#analytics" className="px-3 py-1.5 rounded-lg hover:text-ink hover:bg-surface-raised transition">
              Analytics
            </a>
            <a href="#care-circle" className="px-3 py-1.5 rounded-lg hover:text-ink hover:bg-surface-raised transition">
              Care Circle
            </a>
          </nav>
        </div>

        {/* Phase Pill & Actions */}
        <div className="flex items-center gap-3">
          {/* Phase Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-phase-follicular/15 text-emerald-800 dark:text-emerald-200 border border-phase-follicular/30">
            <span className="h-2 w-2 rounded-full bg-phase-follicular animate-ping" />
            <span>{phaseName}</span>
          </div>

          {/* Notification Button */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen((o) => !o)}
              className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-raised transition relative"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger" />
            </button>

            {/* Notification Drawer Popover */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-surface border border-border shadow-soft p-4 z-50 text-sm animate-fade-up">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="font-semibold text-ink">Notifications</span>
                  <span className="text-xs text-ink-faint">2 new</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-plum-50/60 dark:bg-plum-900/20 text-ink">
                    <p className="font-medium">Hydration Reminder</p>
                    <p className="text-ink-muted mt-0.5">Drink a glass of water for your follicular phase boost.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface-raised border border-border text-ink">
                    <p className="font-medium">Fertile Window Approaching</p>
                    <p className="text-ink-muted mt-0.5">Predicted high fertility starts in 3 days.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile & Logout */}
          <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-border">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-plum-100 dark:bg-plum-900/50 border border-plum-300 text-plum-700 dark:text-plum-300 flex items-center justify-center font-medium text-xs">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-ink max-w-[120px] truncate">
                {displayName}
              </span>
            </div>
            <LogoutButton />
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-raised transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-surface px-4 pt-2 pb-4 space-y-3 animate-fade-up">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-surface-raised">
            <div className="h-9 w-9 rounded-full bg-plum-700 text-white flex items-center justify-center font-bold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-sm text-ink">{displayName}</span>
              <span className="text-xs text-ink-muted">{user?.email}</span>
            </div>
          </div>
          <nav className="flex flex-col space-y-1 text-sm font-medium">
            <Link href="/dashboard" className="px-3 py-2 rounded-lg bg-plum-50 dark:bg-plum-900/30 text-plum-700 dark:text-plum-300 font-semibold">
              Dashboard
            </Link>
            <a href="#calendar" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-raised">
              Calendar
            </a>
            <a href="#analytics" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-raised">
              Analytics
            </a>
            <a href="#care-circle" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-raised">
              Care Circle
            </a>
          </nav>
          <div className="pt-2 border-t border-border">
            <LogoutButton />
          </div>
        </div>
      )}
    </header>
  );
}
