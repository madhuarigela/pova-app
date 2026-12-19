import type { Database } from "@/types/database";

type Tables = Database["public"]["Tables"];
type Profile = Tables["profiles"]["Row"];
type CycleLog = Tables["cycle_logs"]["Row"];
type SymptomLog = Tables["symptom_logs"]["Row"] & { pain_level?: number; flow?: string };
export interface TrackerData {
  profile: Profile | null;
  cycleLogs: CycleLog[];
  symptomLogs: SymptomLog[];
}

const KEY = "pova.local-tracker.v1";
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
export function readTracker(): TrackerData {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { profile: null, cycleLogs: [], symptomLogs: [] };
  const data = JSON.parse(raw) as TrackerData;
  if (!Array.isArray(data.cycleLogs) || !Array.isArray(data.symptomLogs)) throw new Error("Local tracking data is invalid.");
  return data;
}
export function saveTracker(data: TrackerData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
export function clearTracker() {
  localStorage.removeItem(KEY);
}
export function saveProfile(values: Pick<Profile, "name" | "date_of_birth" | "height_cm" | "weight_kg" | "avg_cycle_length" | "avg_period_length">, startDate: string) {
  const data = readTracker();
  const stamp = new Date().toISOString();
  data.profile = {
    id: "local", pregnancy_mode: false, dark_mode_preference: null, locale: null,
    health_preferences: null, created_at: stamp, ...data.profile, ...values,
    onboarding_completed_at: stamp, updated_at: stamp,
  };
  if (startDate && !data.cycleLogs.some(log => log.start_date === startDate)) {
    data.cycleLogs.unshift({ id: crypto.randomUUID(), user_id: "local", start_date: startDate, end_date: null, flow_intensity: null, created_at: stamp, updated_at: stamp });
  }
  saveTracker(data);
}
export function saveSymptoms(log: { symptoms: string[]; mood?: string; energyLevel: number; notes?: string; painLevel: number; flow?: string }) {
  const data = readTracker();
  const today = localDate();
  const old = data.symptomLogs.find(entry => entry.log_date === today);
  const entry: SymptomLog = {
    id: old?.id ?? crypto.randomUUID(), user_id: "local", log_date: today,
    symptoms: log.symptoms, mood: log.mood || null, energy_level: log.energyLevel,
    notes: log.notes || null, created_at: old?.created_at ?? new Date().toISOString(),
    pain_level: log.painLevel, flow: log.flow,
  };
  data.symptomLogs = [entry, ...data.symptomLogs.filter(item => item.log_date !== today)];
  saveTracker(data);
}
