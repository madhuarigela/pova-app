import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readTracker, savePeriod, saveSymptoms, clearTracker } from "./local-tracker";
import { buildCsv, buildReminderCalendar, recentInsights, restoreBackup, saveReminders } from "./tracker-tools";
beforeEach(()=>{const map=new Map<string,string>();vi.stubGlobal("localStorage",{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v),removeItem:(k:string)=>map.delete(k)});});
afterEach(()=>vi.unstubAllGlobals());
describe("tracking tools",()=>{
  it("restores a backup only after full validation",()=>{
    savePeriod("2024-02-01","2024-02-04","medium");
    saveSymptoms({symptoms:["Cramps"],painLevel:2,energyLevel:3,sleepHours:7.5,waterMl:1200},"2024-02-02");
    saveReminders({daily:true,time:"19:30",period:true,leadDays:3});
    const snapshot=readTracker();
    expect(()=>restoreBackup('{"profile":null,"cycleLogs":[{}],"symptomLogs":[]}')).toThrow();
    expect(readTracker()).toEqual(snapshot);
    clearTracker();restoreBackup(JSON.stringify(snapshot));expect(readTracker()).toEqual(snapshot);
    expect(recentInsights(snapshot,"2024-02-10").meanSleep).toBe(7.5);
    expect(recentInsights(snapshot,"2024-02-10").periodDays).toBe(4);
  });
  it("exports formulas as text and generic calendar alerts",()=>{
    saveSymptoms({symptoms:[],painLevel:0,energyLevel:3,notes:"=SUM(1,2)"},"2024-02-02");
    expect(buildCsv(readTracker())).toContain("'=SUM(1,2)");
    const event=buildReminderCalendar("2024-02-10","19:30",true);
    expect(event).toContain("DTSTART:20240210T193000");
    expect(event).toContain("RRULE:FREQ=DAILY");
    expect(event).toContain("SUMMARY:Personal reminder");
  });
});
