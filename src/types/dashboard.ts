export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface CycleStatus {
  currentDay: number;
  totalDays: number;
  phase: CyclePhase;
  phaseName: string;
  phaseDescription: string;
  nextPeriodDays: number;
  nextPeriodDate: string;
  periodLengthDays: number;
  confidenceScore: number; // percentage, e.g. 94
  fertileWindow: {
    isFertileNow: boolean;
    chance: "Low" | "Medium" | "High" | "Peak";
    ovulationDay: number;
    startDate: string;
    endDate: string;
  };
}

export interface SymptomLog {
  id: string;
  date: string;
  flow?: "Light" | "Medium" | "Heavy" | "Spotting";
  painLevel?: number; // 0-5
  energyLevel?: number; // 0-5
  symptoms: string[];
  mood?: string;
  notes?: string;
}

export interface CareCircleMember {
  id: string;
  name: string;
  role: "Partner" | "Doctor" | "Caregiver";
  avatarUrl?: string;
  sharingActive: boolean;
}

export interface HealthReminder {
  id: string;
  title: string;
  category: "Hydration" | "Supplement" | "Sleep" | "Cycle";
  time?: string;
  completed: boolean;
}

export interface RecentActivity {
  id: string;
  title: string;
  timestamp: string;
  type: "symptom" | "mood" | "note" | "sync" | "ai";
  iconName?: string;
}

export interface AIChatMessage {
  id: string;
  sender: "user" | "pova";
  text: string;
  timestamp: string;
}
