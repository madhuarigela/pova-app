import type { Database } from "@/types/database";

type Tables = Database["public"]["Tables"];
type Profile = Tables["profiles"]["Row"];
export type CycleLog = Tables["cycle_logs"]["Row"];
export type SymptomLog = Tables["symptom_logs"]["Row"] & { pain_level?: number; flow?: string; sleep_hours?: number; water_ml?: number; basal_temp_c?: number; cervical_fluid?: string; lh_test?: string; medication_note?: string; product_changes?: number };
export interface TrackerData {
  profile: Profile | null;
  cycleLogs: CycleLog[];
  symptomLogs: SymptomLog[];
  dailyGoals?: Record<string, string[]>;
  theme?: "light" | "dark";
  reminders?: { daily: boolean; time: string; period: boolean; leadDays: number };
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
export function saveSymptoms(log: { symptoms: string[]; mood?: string; energyLevel?: number; notes?: string; painLevel?: number; flow?: string; sleepHours?: number; waterMl?: number; basalTemp?: number; cervicalFluid?: string; lhTest?: string; medicationNote?: string; productChanges?: number }, date = localDate()) {
  const data = readTracker();
  if (!validDate(date) || date > localDate()) throw new Error("Choose a valid date that is not in the future.");
  if (log.sleepHours !== undefined && (!Number.isFinite(log.sleepHours) || log.sleepHours < 0 || log.sleepHours > 24)) throw new Error("Sleep must be between 0 and 24 hours.");
  if (log.waterMl !== undefined && (!Number.isFinite(log.waterMl) || log.waterMl < 0 || log.waterMl > 100000)) throw new Error("Enter a valid water amount.");
  if (log.basalTemp !== undefined && (!Number.isFinite(log.basalTemp) || log.basalTemp < 30 || log.basalTemp > 45)) throw new Error("Enter a valid temperature in °C or leave it blank.");
  if (log.productChanges !== undefined && (!Number.isInteger(log.productChanges) || log.productChanges < 0 || log.productChanges > 100)) throw new Error("Enter a valid number of product changes.");
  if (log.painLevel!==undefined&&(!Number.isInteger(log.painLevel)||log.painLevel<0||log.painLevel>5)) throw new Error("Invalid pain level.");
  if (log.energyLevel!==undefined&&(!Number.isInteger(log.energyLevel)||log.energyLevel<1||log.energyLevel>5)) throw new Error("Invalid energy level.");
  const today = date;
  const old = data.symptomLogs.find(entry => entry.log_date === today);
  const entry: SymptomLog = {
    id: old?.id ?? crypto.randomUUID(), user_id: "local", log_date: today,
    symptoms: log.symptoms, mood: log.mood || null, energy_level: log.energyLevel??null,
    notes: log.notes || null, created_at: old?.created_at ?? new Date().toISOString(),
    pain_level: log.painLevel, flow: log.flow,
    sleep_hours: log.sleepHours, water_ml: log.waterMl,
    basal_temp_c: log.basalTemp, cervical_fluid: log.cervicalFluid || undefined, lh_test: log.lhTest || undefined, medication_note: log.medicationNote || undefined, product_changes: log.productChanges,
  };
  data.symptomLogs = [entry, ...data.symptomLogs.filter(item => item.log_date !== today)];
  saveTracker(data);
}

export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function dayDifference(from: string, to: string) {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);
}
export function addDays(from: string, days: number) {
  return new Date(Date.parse(from + "T00:00:00Z") + days * 86400000).toISOString().slice(0,10);
}
export function savePeriod(start: string, end: string, flow: CycleLog["flow_intensity"], id?: string) {
  if (!validDate(start) || start > localDate() || (end && (!validDate(end) || end < start || end > localDate()))) {
    throw new Error("Choose valid period dates. End must be on or after start; neither can be in the future.");
  }
  const data = readTracker();
  const old = data.cycleLogs.find(log => log.id === id);
  if (data.cycleLogs.some(log => log.id !== id && log.start_date === start)) throw new Error("A period with this start date already exists. Edit it in history.");
  const stamp = new Date().toISOString();
  const entry: CycleLog = { id: old?.id ?? crypto.randomUUID(), user_id: "local", start_date: start, end_date: end || null, flow_intensity: flow, created_at: old?.created_at ?? stamp, updated_at: stamp };
  data.cycleLogs = [entry, ...data.cycleLogs.filter(log => log.id !== entry.id)].sort((a,b) => b.start_date.localeCompare(a.start_date));
  saveTracker(data);
}
export function deleteEntry(kind: "period" | "daily", id: string) {
  const data = readTracker();
  if (kind === "period") data.cycleLogs = data.cycleLogs.filter(log => log.id !== id);
  else data.symptomLogs = data.symptomLogs.filter(log => log.id !== id);
  saveTracker(data);
}
export function toggleGoal(date: string, goal: string) {
  const data = readTracker();
  const tasks = data.dailyGoals?.[date] || [];
  data.dailyGoals = { ...data.dailyGoals, [date]: tasks.includes(goal) ? tasks.filter(task => task !== goal) : [...tasks, goal] };
  saveTracker(data);
}
export function setTheme(theme: "light" | "dark") {
  const data = readTracker();
  data.theme = theme;
  saveTracker(data);
}
export function getSummary(data: TrackerData, today = localDate()) {
  const periods = [...data.cycleLogs].filter(log => validDate(log.start_date) && log.start_date <= today).sort((a,b) => b.start_date.localeCompare(a.start_date));
  const intervals = periods.slice(0, 7).slice(0,-1).map((log,i) => dayDifference(periods[i+1]!.start_date, log.start_date)).filter(n=>n>0);
  const average = intervals.length ? Math.round(intervals.reduce((a,b)=>a+b,0)/intervals.length) : data.profile?.avg_cycle_length ?? 28;
  const latest = periods[0];
  const day = latest ? dayDifference(latest.start_date,today)+1 : null;
  const next = latest ? addDays(latest.start_date, average) : null;
  return { periods, average, day, next, remaining: next ? dayDifference(today,next) : null, sampleCount: intervals.length };
}
