import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readTracker, savePeriod, saveSymptoms } from "./local-tracker";
import { cycleOutlook, dayKind, reportRows } from "./cycle-outlook";
import { parseBackup, buildCsv } from "./tracker-tools";
beforeEach(()=>{const map=new Map<string,string>();vi.stubGlobal("localStorage",{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v),removeItem:(k:string)=>map.delete(k)});});
afterEach(()=>vi.unstubAllGlobals());
describe("cycle outlook",()=>{
  it("separates actual dates and estimates, without rolling missed estimates forward",()=>{
    savePeriod("2024-01-01","2024-01-05","medium");savePeriod("2024-01-29","","light");
    const d=readTracker();expect(cycleOutlook(d,"2024-02-02").predictedStart).toBe("2024-02-26");
    expect(cycleOutlook(d,"2024-02-02").predictedEnd).toBe("2024-03-01");
    expect(dayKind(d,"2024-01-03","2024-02-02")).toBe("recorded");
    expect(dayKind(d,"2024-02-27","2024-02-02")).toBe("estimated");
    expect(cycleOutlook(d,"2024-03-02").predictedStart).toBeNull();
    savePeriod("2024-01-29","2024-02-02","light",d.cycleLogs[0]!.id);
    expect(cycleOutlook(readTracker(),"2024-02-02").typical).toBe(5);
  });
  it("preserves optional observations across backups and reports",()=>{
    saveSymptoms({symptoms:["Cramps"],basalTemp:36.45,cervicalFluid:"Creamy",lhTest:"Negative",medicationNote:"Test",productChanges:3},"2024-02-02");
    const d=readTracker();expect(d.symptomLogs[0]?.energy_level).toBeNull();
    expect(parseBackup(JSON.stringify(d)).symptomLogs[0]?.basal_temp_c).toBe(36.45);
    expect(parseBackup(JSON.stringify(d)).symptomLogs[0]?.product_changes).toBe(3);
    expect(reportRows(d,30,"2024-02-10").daily).toHaveLength(1);
    expect(buildCsv(d)).toContain("Test");
  });
});