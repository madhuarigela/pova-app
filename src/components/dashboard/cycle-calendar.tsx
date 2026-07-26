"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

interface CycleCalendarProps {
  onSelectDay?: (day: number) => void;
}

export function CycleCalendar({ onSelectDay }: CycleCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState("July 2026");
  const [selectedDay, setSelectedDay] = useState(26);

  // Sample calendar grid data for July 2026 (31 days, starting on Wednesday)
  const daysInMonth = 31;
  const startDayOfWeek = 3; // Wednesday (0-indexed: Sun=0, Mon=1, Tue=2, Wed=3)

  // Cycle phase day mappings for current month
  const periodDays = [1, 2, 3, 4, 5, 29, 30, 31];
  const fertileDays = [12, 13, 14, 15, 16, 17];
  const ovulationDay = 14;
  const loggedDays = [2, 14, 25, 26];

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const leadingBlanks = Array.from({ length: startDayOfWeek }, (_, i) => i);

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
            <p className="text-xs text-ink-muted">July 2026 • 28-day cycle</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setCurrentMonth("June 2026")}
            className="p-1.5 rounded-lg border border-border hover:bg-surface-raised transition text-ink-muted"
            aria-label="Previous Month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-ink px-2">{currentMonth}</span>
          <button
            onClick={() => setCurrentMonth("August 2026")}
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
          const isFertile = fertileDays.includes(day);
          const isOvulation = day === ovulationDay;
          const isToday = day === 26;
          const isSelected = day === selectedDay;
          const hasLog = loggedDays.includes(day);

          let bgClass = "hover:bg-surface-raised text-ink border-transparent";
          if (isPeriod) {
            bgClass = "bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold border-rose-400/40";
          } else if (isFertile) {
            bgClass = "bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold border-amber-400/40";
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
              {isOvulation && (
                <span className="absolute top-0.5 right-0.5 text-[9px]">✨</span>
              )}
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
          <span>Period</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span>Fertile Window</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px]">✨</span>
          <span>Ovulation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-plum-500" />
          <span>Log Recorded</span>
        </div>
      </div>
    </div>
  );
}
