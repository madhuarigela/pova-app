"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import type { Database } from "@/types/database";

interface CycleCalendarProps {
  cycleLogs: Database["public"]["Tables"]["cycle_logs"]["Row"][];
  symptomLogs: Database["public"]["Tables"]["symptom_logs"]["Row"][];
  onSelectDay?: (day: number) => void;
}

export function CycleCalendar({ cycleLogs, symptomLogs, onSelectDay }: CycleCalendarProps) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthName = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDayOfWeek = new Date(year, month, 1).getDay();

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const leadingBlanks = Array.from({ length: startDayOfWeek }, (_, i) => i);

  // Extract period log dates for the current view month
  const periodDays: number[] = [];
  (cycleLogs || []).forEach((log) => {
    if (!log.start_date) return;
    const logDate = new Date(log.start_date);
    if (logDate.getFullYear() === year && logDate.getMonth() === month) {
      periodDays.push(logDate.getDate());
    }
  });

  // Extract symptom log dates for the current view month
  const loggedDays: number[] = [];
  (symptomLogs || []).forEach((log) => {
    if (!log.log_date) return;
    const logDate = new Date(log.log_date);
    if (logDate.getFullYear() === year && logDate.getMonth() === month) {
      loggedDays.push(logDate.getDate());
    }
  });

  const changeMonth = (offset: number) => {
    setViewDate(new Date(year, month + offset, 1));
  };

  return (
    <div id="calendar" className="card p-5 glass space-y-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-plum-100 dark:bg-plum-900/40 text-plum-700 dark:text-plum-300">
            <CalendarIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-ink text-base">Cycle Calendar</h2>
            <p className="text-xs text-ink-muted">Real Supabase log entries</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => changeMonth(-1)}
            className="p-1.5 rounded-lg border border-border hover:bg-surface-raised transition text-ink-muted"
            aria-label="Previous Month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-ink px-2">{monthName}</span>
          <button
            onClick={() => changeMonth(1)}
            className="p-1.5 rounded-lg border border-border hover:bg-surface-raised transition text-ink-muted"
            aria-label="Next Month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-semibold text-ink-faint">
        <span>SU</span>
        <span>MO</span>
        <span>TU</span>
        <span>WE</span>
        <span>TH</span>
        <span>FR</span>
        <span>SA</span>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {leadingBlanks.map((b) => (
          <div key={`blank-${b}`} className="h-9 w-full rounded-xl opacity-0" />
        ))}
        {daysArray.map((day) => {
          const isPeriod = periodDays.includes(day);
          const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const isSelected = day === selectedDay;
          const hasLog = loggedDays.includes(day);

          let bgClass = "hover:bg-surface-raised text-ink border-transparent";
          if (isPeriod) {
            bgClass = "bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold border-rose-400/40";
          }

          if (isToday) {
            bgClass += " ring-2 ring-plum-500 font-extrabold";
          }

          if (isSelected) {
            bgClass += " bg-plum-700 text-white border-plum-800 shadow-sm";
          }

          return (
            <button
              key={day}
              onClick={() => {
                setSelectedDay(day);
                onSelectDay?.(day);
              }}
              className={`h-9 w-full rounded-xl border flex flex-col items-center justify-center relative text-xs transition-all ${bgClass}`}
            >
              <span>{day}</span>
              {hasLog && !isSelected && (
                <span className="h-1 w-1 rounded-full bg-plum-500 absolute bottom-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between text-[11px] text-ink-muted gap-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span>Logged Period</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-plum-500" />
          <span>Symptom Logged</span>
        </div>
        <span className="text-[10px] text-ink-faint">
          {periodDays.length === 0 && loggedDays.length === 0 ? "No logs recorded for this month" : `${periodDays.length} period logs • ${loggedDays.length} symptom logs`}
        </span>
      </div>
    </div>
  );
}
