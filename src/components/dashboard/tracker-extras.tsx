"use client";
import { useEffect, useState } from "react";
import { Bell, Download, Upload, FileSpreadsheet, CalendarPlus, ShieldCheck, Trash2 } from "lucide-react";
import { addDays, clearTracker, getSummary, localDate, readTracker } from "@/lib/local-tracker";
import type { TrackerData } from "@/lib/local-tracker";
import { DEFAULT_REMINDERS, saveReminders, parseBackup, restoreBackup, recentInsights, buildCsv, buildReminderCalendar } from "@/lib/tracker-tools";

const btn="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-semibold hover:bg-surface-raised";
const field="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink";
function download(content:string,filename:string,mime:string){
  const native = (window as Window & { PovaNative?: { saveFile: (content:string, filename:string, mime:string)=>void } }).PovaNative;
  if(native){native.saveFile(content,filename,mime);return;}
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function TrackerExtras({data,changed,checkIn}:{data:TrackerData;changed:()=>void;checkIn:()=>void}){
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [now,setNow]=useState(()=>new Date());
  const [importing,setImporting]=useState(false);
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(timer);},[]);
  const today=localDate(now);
  const clock=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
  const stats=recentInsights(data,today);
  const prefs=data.reminders??DEFAULT_REMINDERS;
  const summary=getSummary(data,today);
  const checkDue=prefs.daily&&clock>=prefs.time&&!data.symptomLogs.some(l=>l.log_date===today);
  const periodDue=prefs.period&&summary.remaining!==null&&summary.remaining>=0&&summary.remaining<=prefs.leadDays;
  function run(fn:()=>void,msg:string){setError("");setNotice("");try{fn();changed();setNotice(msg);}catch(e){setError(e instanceof Error?e.message:"Unable to complete this action.");}}
  function update(values:Partial<typeof prefs>){run(()=>saveReminders({...prefs,...values}),"Reminder settings saved.");}
  async function importFile(file:File){
    setImporting(true);setError("");setNotice("");
    try {
      if(file.size>5_000_000)throw new Error("Backup must be under 5 MB.");
      const raw=await file.text();const preview=parseBackup(raw);
      if(!window.confirm("Restore "+preview.cycleLogs.length+" periods and "+preview.symptomLogs.length+" daily entries? This replaces all current Pova records and settings. Export a backup first if needed."))return;
      restoreBackup(raw);changed();setNotice("Backup restored on this browser.");
    }catch(e){setError(e instanceof Error?e.message:"Unable to restore backup.");}
    finally{setImporting(false);}
  }
  const metrics=[
    ["Check-ins",stats.checkins],["Logged period days",stats.periodDays],["Average pain",stats.meanPain===null?"—":stats.meanPain+"/5"],["Average energy",stats.meanEnergy===null?"—":stats.meanEnergy+"/5"],
    ["Average sleep",stats.meanSleep===null?"—":stats.meanSleep+" h"],["Average water logged",stats.meanWater===null?"—":stats.meanWater+" mL"]
  ];
  return <div className="space-y-4">
    <section className="card min-w-0 p-4 sm:p-6">
      <h2 className="text-xl font-semibold">Last 30 days</h2><p className="mt-1 text-xs text-ink-muted">Summary of your recorded entries, not a health assessment.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">{metrics.map(([label,value])=><div key={label} className="rounded-2xl border border-border bg-surface-raised p-4"><div className="text-xl font-semibold tabular-nums">{value}</div><div className="mt-1 text-xs text-ink-muted">{label}</div></div>)}</div>
      {stats.topSymptoms.length>0&&<div className="mt-5"><h3 className="text-sm font-semibold">Most frequently logged symptoms</h3><div className="mt-3 space-y-2">{stats.topSymptoms.map(([name,count])=><div key={name} className="grid grid-cols-[minmax(90px,1fr)_2fr_auto] items-center gap-2 text-xs"><span className="break-words">{name}</span><div className="h-2 overflow-hidden rounded-full bg-surface-raised"><div className="h-full rounded-full bg-plum-500" style={{width:Math.min(100,count/Math.max(stats.checkins,1)*100)+"%"}}/></div><span>{count} days</span></div>)}</div></div>}
    </section>
    <section className="card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><Bell size={20}/>Reminders</h2>
      <p className="mt-1 text-xs text-ink-muted">In-app reminders appear while Pova is open. Calendar alerts require importing the downloaded event into your calendar app.</p>
      {checkDue&&<div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-plum-100 p-3 text-plum-900"><p className="text-sm">Your daily check-in is due.</p><button className="rounded-lg bg-plum-700 px-3 py-2 text-sm text-white" onClick={checkIn}>Check in</button></div>}
      {periodDue&&<p className="mt-3 rounded-xl bg-rose-100 p-3 text-sm text-rose-900">Your estimated period date is {summary.remaining===0?"today":summary.remaining+" day(s) away"}.</p>}
      <div className="pova-two-column mt-4">
        <div className="space-y-3 rounded-2xl border border-border p-4">
          <label className="flex items-center gap-3 font-medium"><input type="checkbox" className="accent-plum-700" checked={prefs.daily} onChange={e=>update({daily:e.target.checked})}/>Daily check-in</label>
          <label className="flex flex-wrap items-center gap-2 text-sm">Time<input className={field} type="time" value={prefs.time} onChange={e=>{if(e.target.value)update({time:e.target.value});}}/></label>
          <button className={btn} onClick={()=>run(()=>download(buildReminderCalendar(clock>=prefs.time?addDays(today,1):today,prefs.time,true),"pova-daily.ics","text/calendar"),"Daily calendar file created.")}><CalendarPlus size={16}/>Daily calendar alert</button>
        </div>
        <div className="space-y-3 rounded-2xl border border-border p-4">
          <label className="flex items-center gap-3 font-medium"><input type="checkbox" className="accent-plum-700" checked={prefs.period} onChange={e=>update({period:e.target.checked})}/>Estimated period notice</label>
          <label className="flex flex-wrap items-center gap-2 text-sm">Days before<select className={field} value={prefs.leadDays} onChange={e=>update({leadDays:+e.target.value})}>{[0,1,2,3,4,5,6,7].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
          <button className={btn+" disabled:opacity-40"} disabled={!summary.next||summary.remaining===null||summary.remaining<0} onClick={()=>{if(summary.next){const d=addDays(summary.next,-prefs.leadDays);run(()=>download(buildReminderCalendar(d<today?today:d,prefs.time),"pova-estimate.ics","text/calendar"),"Estimate calendar file created.");}}}><CalendarPlus size={16}/>Period calendar alert</button>
        </div>
      </div>
    </section>
    <section className="card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck size={20}/>Manage your data</h2>
      <p className="mt-1 text-sm text-ink-muted">Records stay on this browser. Exports contain sensitive information; calendar exports use a generic event title. Calendar providers may sync events.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className={btn} onClick={()=>run(()=>download(JSON.stringify(readTracker(),null,2),"pova-"+today+".json","application/json"),"Backup downloaded.")}><Download size={16}/>JSON backup</button>
        <button className={btn} onClick={()=>run(()=>download(buildCsv(readTracker()),"pova-"+today+".csv","text/csv;charset=utf-8"),"CSV report downloaded.")}><FileSpreadsheet size={16}/>CSV report</button>
        <label className={btn+" cursor-pointer "+(importing?"opacity-50":"")}>
          <Upload size={16}/>{importing?"Reading backup…":"Restore backup"}
          <input className="sr-only" type="file" accept=".json,application/json" disabled={importing} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void importFile(file);}}/>
        </label>
        <button className={btn+" text-danger"} onClick={()=>{if(window.confirm("Permanently delete all Pova records and settings from this browser?"))run(clearTracker,"Local data cleared.");}}><Trash2 size={16}/>Clear data</button>
      </div>
      {notice&&<p role="status" className="mt-3 text-sm text-ink-muted">{notice}</p>}
      {error&&<p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </section>
  </div>;
}
