import { addDays, dayDifference, getSummary, localDate } from "./local-tracker";
import type { TrackerData } from "./local-tracker";

export function cycleOutlook(data:TrackerData,today=localDate()){
  const summary=getSummary(data,today);
  const durations=summary.periods.filter(p=>p.end_date&&p.end_date>=p.start_date).slice(0,6).map(p=>dayDifference(p.start_date,p.end_date!)+1);
  const intervals=summary.periods.slice(0,7).slice(0,-1).map((p,i)=>dayDifference(summary.periods[i+1]!.start_date,p.start_date)).filter(n=>n>0);
  const typical=durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length):data.profile?.avg_period_length??5;
  const predictedStart=summary.next&&summary.next>=today?summary.next:null;
  const predictedEnd=predictedStart?addDays(predictedStart,Math.max(1,typical)-1):null;
  const latest=summary.periods[0];
  return {...summary,latest,typical,predictedStart,predictedEnd,durations,intervals,shortest:intervals.length?Math.min(...intervals):null,longest:intervals.length?Math.max(...intervals):null};
}
export function dayKind(data:TrackerData,date:string,today=localDate()){
  if(data.cycleLogs.some(p=>date>=p.start_date&&date<=(p.end_date||p.start_date)))return "recorded";
  const o=cycleOutlook(data,today);
  if(o.predictedStart&&o.predictedEnd&&date>=o.predictedStart&&date<=o.predictedEnd)return "estimated";
  return "none";
}
export function reportRows(data:TrackerData,days:number,today=localDate()){
  const from=addDays(today,1-days);
  return {from,today,periods:data.cycleLogs.filter(p=>p.start_date<=today&&(p.end_date??p.start_date)>=from).sort((a,b)=>b.start_date.localeCompare(a.start_date)),daily:data.symptomLogs.filter(p=>p.log_date>=from&&p.log_date<=today).sort((a,b)=>b.log_date.localeCompare(a.log_date))};
}
