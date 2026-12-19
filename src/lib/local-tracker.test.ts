import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { validDate, dayDifference, readTracker, savePeriod, saveSymptoms, getSummary, toggleGoal, setTheme, deleteEntry, clearTracker } from "./local-tracker";

beforeEach(() => {
  const map = new Map<string,string>();
  vi.stubGlobal("localStorage", { getItem:(k:string)=>map.get(k)??null, setItem:(k:string,v:string)=>map.set(k,v), removeItem:(k:string)=>map.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());
describe("local tracker", () => {
  it("validates calendar dates and computes whole days", () => {
    expect(validDate("2024-02-30")).toBe(false);
    expect(validDate("2024-02-29")).toBe(true);
    expect(dayDifference("2024-03-09","2024-03-11")).toBe(2);
  });
  it("edits and deletes periods without duplicate starts, and keeps overdue estimates", () => {
    savePeriod("2024-01-01","2024-01-05","medium");
    savePeriod("2024-01-29","2024-02-02","light");
    expect(()=>savePeriod("2024-01-01","",null)).toThrow();
    expect(()=>savePeriod("2024-01-30","2024-01-29",null)).toThrow();
    expect(getSummary(readTracker(),"2024-03-01").remaining).toBe(-4);
    const first=readTracker().cycleLogs.find(x=>x.start_date==="2024-01-01")!;
    savePeriod("2024-01-02","2024-01-05","heavy",first.id);
    expect(readTracker().cycleLogs).toHaveLength(2);
    deleteEntry("period",first.id);
    expect(readTracker().cycleLogs).toHaveLength(1);
  });
  it("upserts historical daily entries and persists checklist and theme", () => {
    saveSymptoms({symptoms:["Cramps"], painLevel:2, energyLevel:3},"2024-01-02");
    saveSymptoms({symptoms:["Fatigue"], painLevel:0, energyLevel:4},"2024-01-02");
    expect(readTracker().symptomLogs).toHaveLength(1);
    expect(readTracker().symptomLogs[0]?.symptoms).toEqual(["Fatigue"]);
    toggleGoal("2024-01-02","Rest");
    expect(readTracker().dailyGoals?.["2024-01-02"]).toEqual(["Rest"]);
    setTheme("dark");
    expect(readTracker().theme).toBe("dark");
    clearTracker();
    expect(readTracker()).toEqual({profile:null,cycleLogs:[],symptomLogs:[]});
  });
});
