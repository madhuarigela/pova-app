import type { CycleStatus, CyclePhase } from "@/types/dashboard";

interface ProfileData {
  name?: string | null;
  avg_cycle_length?: number | null;
  avg_period_length?: number | null;
}

interface CycleLogItem {
  start_date: string;
  end_date?: string | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateCycleMetrics(
  profile: ProfileData | null,
  cycleLogs: CycleLogItem[]
): CycleStatus | null {
  if (!profile || !profile.avg_cycle_length || !cycleLogs || cycleLogs.length === 0) {
    return null;
  }

  // Sort logs by start_date descending (newest first)
  const sortedLogs = [...cycleLogs].sort(
    (a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );

  const latestLog = sortedLogs[0];
  if (!latestLog || !latestLog.start_date) {
    return null;
  }
  const lastPeriodStart = new Date(latestLog.start_date);
  const today = new Date();

  // Reset time portions for accurate day count
  lastPeriodStart.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((today.getTime() - lastPeriodStart.getTime()) / MS_PER_DAY);
  if (daysDiff < 0) {
    return null;
  }

  const avgCycle = profile.avg_cycle_length;
  const avgPeriod = profile.avg_period_length || 5;

  const currentDay = (daysDiff % avgCycle) + 1;
  const ovulationDay = Math.max(1, Math.round(avgCycle - 14));

  // Determine current phase
  let phase: CyclePhase = "follicular";
  let phaseName = "Follicular Phase";
  let phaseDescription = "Estrogen levels are rising. Energy and focus are naturally increasing.";

  if (currentDay <= avgPeriod) {
    phase = "menstrual";
    phaseName = "Menstrual Phase";
    phaseDescription = "Estrogen and progesterone are at baseline. Prioritize rest and hydration.";
  } else if (currentDay >= ovulationDay - 1 && currentDay <= ovulationDay + 1) {
    phase = "ovulation";
    phaseName = "Ovulation Phase";
    phaseDescription = "Estrogen and Luteinizing Hormone peak. High energy and fertile window active.";
  } else if (currentDay > ovulationDay + 1) {
    phase = "luteal";
    phaseName = "Luteal Phase";
    phaseDescription = "Progesterone rises to support metabolism. Focus on magnesium-rich foods and steady movement.";
  }

  // Next Period Calculation
  const nextPeriodDays = avgCycle - (currentDay - 1);
  const nextPeriodDateObj = new Date(lastPeriodStart.getTime() + avgCycle * MS_PER_DAY);
  const nextPeriodDate = nextPeriodDateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Fertile Window Calculation
  const fertileStartObj = new Date(lastPeriodStart.getTime() + (ovulationDay - 5) * MS_PER_DAY);
  const fertileEndObj = new Date(lastPeriodStart.getTime() + (ovulationDay + 1) * MS_PER_DAY);

  const fertileStartDate = fertileStartObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const fertileEndDate = fertileEndObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const isFertileNow = currentDay >= Math.max(1, ovulationDay - 5) && currentDay <= (ovulationDay + 1);
  const chance: "Low" | "Medium" | "High" | "Peak" = currentDay === ovulationDay ? "Peak" : isFertileNow ? "High" : "Low";

  return {
    currentDay,
    totalDays: avgCycle,
    phase,
    phaseName,
    phaseDescription,
    nextPeriodDays,
    nextPeriodDate,
    periodLengthDays: avgPeriod,
    confidenceScore: sortedLogs.length >= 3 ? 95 : 85,
    fertileWindow: {
      isFertileNow,
      chance,
      ovulationDay,
      startDate: fertileStartDate,
      endDate: fertileEndDate,
    },
  };
}
