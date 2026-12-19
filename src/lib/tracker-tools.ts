import { addDays, dayDifference, localDate, validDate, readTracker, saveTracker } from "./local-tracker";
import type { TrackerData, CycleLog, SymptomLog } from "./local-tracker";

export const DEFAULT_REMINDERS = { daily: false, time: "20:00", period: false, leadDays: 3 };
type Reminders = NonNullable<TrackerData["reminders"]>;
const isObject = (v: unknown): v is Record<string,unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max = 10000): v is string => typeof v === "string" && v.length <= max;
const nullableText = (v: unknown, max=10000) => v === null || text(v,max);
const numberRange = (v:unknown, min:number,max:number):v is number => typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
const nullableNumber = (v:unknown,min:number,max:number) => v===null||numberRange(v,min,max);
const date = (v:unknown):v is string => typeof v==="string"&&validDate(v)&&v<=localDate();
const strings = (v:unknown,max=100):v is string[] => Array.isArray(v)&&v.length<=max&&v.every(x=>text(x,200));
const stamp = (v:unknown):v is string => text(v,80)&&Number.isFinite(Date.parse(v));
const validTime = (v:unknown):v is string => typeof v==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
function invalid(): never { throw new Error("This is not a valid Pova backup. Your existing records were not changed."); }
function parseReminders(v: unknown): Reminders {
  if(!isObject(v)||typeof v.daily!=="boolean"||typeof v.period!=="boolean"||!validTime(v.time)||!numberRange(v.leadDays,0,7)||!Number.isInteger(v.leadDays))invalid();
  return {daily:v.daily,time:v.time,period:v.period,leadDays:v.leadDays};
}
export function saveReminders(v:Reminders) {
  const data=readTracker();data.reminders=parseReminders(v);saveTracker(data);
}
// Validate the entire file before any storage write, including legacy v1 exports.
export function parseBackup(raw: string): TrackerData {
  if(raw.length>5_000_000)throw new Error("Backup must be under 5 MB.");
  let v: unknown;
  try{v=JSON.parse(raw);}catch{invalid();}
  if(!isObject(v)||!Array.isArray(v.cycleLogs)||!Array.isArray(v.symptomLogs)||v.cycleLogs.length>10000||v.symptomLogs.length>10000)invalid();
  let profile: TrackerData["profile"]=null;
  if(v.profile!==null){
    const p=v.profile;
    if(!isObject(p)||!nullableText(p.name,200)||!nullableNumber(p.avg_cycle_length,15,60)||!nullableNumber(p.avg_period_length,1,15)||!nullableText(p.date_of_birth,10)||!(p.date_of_birth===null||date(p.date_of_birth))||!nullableNumber(p.height_cm,0,400)||!nullableNumber(p.weight_kg,0,1000)||!stamp(p.created_at)||!stamp(p.updated_at)||!(p.onboarding_completed_at===null||stamp(p.onboarding_completed_at)))invalid();
    profile={id:"local",name:p.name as string|null,avg_cycle_length:p.avg_cycle_length as number|null,avg_period_length:p.avg_period_length as number|null,date_of_birth:p.date_of_birth as string|null,height_cm:p.height_cm as number|null,weight_kg:p.weight_kg as number|null,pregnancy_mode:p.pregnancy_mode===true,dark_mode_preference:null,locale:null,health_preferences:null,created_at:p.created_at,updated_at:p.updated_at,onboarding_completed_at:p.onboarding_completed_at as string|null};
  }
  const ids=new Set<string>(), days=new Set<string>();
  const cycleLogs: CycleLog[]=v.cycleLogs.map((p:unknown)=>{
    if(!isObject(p)||!text(p.id,100)||!p.id||ids.has(p.id)||!date(p.start_date)||days.has(p.start_date)||!(p.end_date===null||(date(p.end_date)&&p.end_date>=p.start_date))||!(p.flow_intensity===null||(typeof p.flow_intensity==="string"&&["spotting","light","medium","heavy"].includes(p.flow_intensity)))||!stamp(p.created_at)||!stamp(p.updated_at))invalid();
    ids.add(p.id);days.add(p.start_date);
    return {id:p.id,user_id:"local",start_date:p.start_date,end_date:p.end_date as string|null,flow_intensity:p.flow_intensity as CycleLog["flow_intensity"],created_at:p.created_at,updated_at:p.updated_at};
  });
  ids.clear();days.clear();
  const symptomLogs: SymptomLog[]=v.symptomLogs.map((p:unknown)=>{
    if(!isObject(p)||!text(p.id,100)||!p.id||ids.has(p.id)||!date(p.log_date)||days.has(p.log_date)||!(p.symptoms===null||strings(p.symptoms))||!nullableText(p.mood,200)||!nullableText(p.notes,100000)||!nullableNumber(p.energy_level,1,5)||!stamp(p.created_at)||!(p.pain_level===undefined||numberRange(p.pain_level,0,5))||!(p.flow===undefined||text(p.flow,100))||!(p.sleep_hours===undefined||numberRange(p.sleep_hours,0,24))||!(p.water_ml===undefined||numberRange(p.water_ml,0,100000))||!(p.basal_temp_c===undefined||numberRange(p.basal_temp_c,30,45))||!(p.cervical_fluid===undefined||text(p.cervical_fluid,100))||!(p.lh_test===undefined||text(p.lh_test,100))||!(p.medication_note===undefined||text(p.medication_note,10000))||!(p.product_changes===undefined||(numberRange(p.product_changes,0,100)&&Number.isInteger(p.product_changes))))invalid();
    ids.add(p.id);days.add(p.log_date);
    return {id:p.id,user_id:"local",log_date:p.log_date,symptoms:p.symptoms as string[]|null,mood:p.mood as string|null,notes:p.notes as string|null,energy_level:p.energy_level as number|null,created_at:p.created_at,pain_level:p.pain_level as number|undefined,flow:p.flow as string|undefined,sleep_hours:p.sleep_hours as number|undefined,water_ml:p.water_ml as number|undefined,basal_temp_c:p.basal_temp_c as number|undefined,cervical_fluid:p.cervical_fluid as string|undefined,lh_test:p.lh_test as string|undefined,medication_note:p.medication_note as string|undefined,product_changes:p.product_changes as number|undefined};
  });
  const out:TrackerData={profile,cycleLogs,symptomLogs};
  if(v.dailyGoals!==undefined){if(!isObject(v.dailyGoals))invalid();const goals:Record<string,string[]>={};for(const [d,g] of Object.entries(v.dailyGoals)){if(!date(d)||!strings(g))invalid();goals[d]=g;}out.dailyGoals=goals;}
  if(v.theme!==undefined){if(v.theme!=="light"&&v.theme!=="dark")invalid();out.theme=v.theme;}
  if(v.reminders!==undefined)out.reminders=parseReminders(v.reminders);
  return out;
}
export function restoreBackup(raw:string){const parsed=parseBackup(raw);saveTracker(parsed);return parsed;}
function csvCell(v:unknown) {
  let s=String(v??"");
  if(/^\s*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export function buildCsv(data:TrackerData){
  const rows:unknown[][]=[["Type","Start / date","End","Flow","Symptoms","Mood","Pain (0-5)","Energy (1-5)","Sleep hours","Water mL","Journal","Temperature °C","Cervical fluid","LH test","Medication note","Product changes"]];
  for(const p of data.cycleLogs)rows.push(["Period",p.start_date,p.end_date,p.flow_intensity]);
  for(const p of data.symptomLogs)rows.push(["Check-in",p.log_date,"",p.flow,p.symptoms?.join("; "),p.mood,p.pain_level,p.energy_level,p.sleep_hours,p.water_ml,p.notes,p.basal_temp_c,p.cervical_fluid,p.lh_test,p.medication_note,p.product_changes]);
  return rows.map(row=>Array.from({length:16},(_,i)=>csvCell(row[i])).join(",")).join("\r\n");
}
const mean=(values:number[])=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length*10)/10:null;
export function recentInsights(data:TrackerData, today=localDate()){
  const from=addDays(today,-29);
  const daily=data.symptomLogs.filter(x=>x.log_date>=from&&x.log_date<=today);
  const values=(f:(x:SymptomLog)=>number|undefined|null)=>daily.map(f).filter((x):x is number=>typeof x==="number"&&Number.isFinite(x));
  const symptomCounts=new Map<string,number>();
  let logDays=0;
  const days=new Set<string>();
  for(const l of data.cycleLogs)if(l.end_date&&validDate(l.start_date)&&validDate(l.end_date)){
    const start=l.start_date>from?l.start_date:from;const end=l.end_date<today?l.end_date:today;
    for(let d=start;d<=end;d=addDays(d,1))days.add(d);
  }else if(l.start_date>=from&&l.start_date<=today)days.add(l.start_date);
  logDays=days.size;
  for(const l of daily)for(const symptom of new Set(l.symptoms||[]))symptomCounts.set(symptom,(symptomCounts.get(symptom)||0)+1);
  return {checkins:daily.length,periodDays:logDays,meanPain:mean(values(x=>x.pain_level)),meanEnergy:mean(values(x=>x.energy_level)),meanSleep:mean(values(x=>x.sleep_hours)),meanWater:mean(values(x=>x.water_ml)),topSymptoms:[...symptomCounts].sort((a,b)=>b[1]-a[1]).slice(0,4)};
}
export function buildReminderCalendar(date: string,time:string,repeatDaily=false) {
  if(!validDate(date)||!validTime(time))throw new Error("Invalid calendar reminder.");
  const d=date.replace(/-/g,""),t=time.replace(":","")+"00";
  const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Pova//Private reminders//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+crypto.randomUUID()+"@pova.local","DTSTAMP:"+stamp,"DTSTART:"+d+"T"+t,"DURATION:PT5M","SUMMARY:Personal reminder",...(repeatDaily?["RRULE:FREQ=DAILY"]:[]),"BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:Personal reminder","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
