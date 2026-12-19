"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { Activity, CalendarDays, Check, ChevronLeft, ChevronRight, Droplets, Heart, Moon, Plus, Settings, Sun, Trash2, X, Pencil, NotebookPen } from "lucide-react";
import { CycleAnalytics } from "@/components/dashboard/cycle-analytics";
import { TrackerExtras } from "@/components/dashboard/tracker-extras";
import { readTracker, localDate, savePeriod, saveSymptoms, deleteEntry, toggleGoal, setTheme, getSummary, dayDifference } from "@/lib/local-tracker";
import type { TrackerData, CycleLog, SymptomLog } from "@/lib/local-tracker";

const EMPTY: TrackerData = { profile: null, cycleLogs: [], symptomLogs: [] };
const GOALS = ["Drink water", "Take a moment to rest", "Move in a way that feels comfortable"];
const SYMPTOMS = ["Cramps", "Headache", "Bloating", "Fatigue", "Backache", "Acne", "Nausea", "Breast tenderness", "Mood swings", "Dizziness"];
const MOODS = ["Calm", "Happy", "Low", "Anxious", "Irritable", "Tired"];
const fmt = (date: string) => new Date(date + "T00:00:00").toLocaleDateString(undefined, { day:"numeric", month:"short", year:"numeric" });
const field = "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-plum-400";
const solid = "inline-flex items-center justify-center gap-2 rounded-xl bg-plum-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-plum-900 focus-visible:ring-2 focus-visible:ring-plum-400";
const subtle = "inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-raised";
const iconBtn = "inline-flex items-center justify-center rounded-lg border border-border bg-surface p-2 text-ink-muted hover:text-ink hover:bg-surface-raised";

function Modal({title, close, children}: {title:string;close:()=>void;children:ReactNode}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {if(e.key === "Escape") close();};
    document.addEventListener("keydown",handler);
    return () => document.removeEventListener("keydown",handler);
  },[close]);
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/45 p-4 backdrop-blur-sm">
    <section role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-3xl border border-border bg-surface p-5 shadow-2xl sm:p-7 max-h-[90vh] overflow-auto">
      <header className="mb-5 flex items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{title}</h2><button type="button" onClick={close} aria-label="Close" className={iconBtn}><X size={19}/></button></header>
      {children}
    </section>
  </div>;
}

function PeriodForm({date, entry, close, done}: {date:string;entry?:CycleLog;close:()=>void;done:()=>void}) {
  const [start,setStart] = useState(entry?.start_date || date);
  const [end,setEnd] = useState(entry?.end_date || "");
  const [flow,setFlow] = useState<CycleLog["flow_intensity"]>(entry?.flow_intensity || null);
  const [error,setError] = useState("");
  function submit(e:FormEvent){e.preventDefault();try{savePeriod(start,end,flow,entry?.id);done();}catch(e){setError(e instanceof Error?e.message:"Could not save period.");}}
  return <Modal title={entry?"Edit period":"Log a period"} close={close}><form onSubmit={submit} className="space-y-4">
    <label className="block space-y-1 text-sm font-medium">Start date<input className={field} type="date" required max={localDate()} value={start} onChange={e=>setStart(e.target.value)}/></label>
    <label className="block space-y-1 text-sm font-medium">End date (optional)<input className={field} type="date" min={start} max={localDate()} value={end} onChange={e=>setEnd(e.target.value)}/></label>
    <label className="block space-y-1 text-sm font-medium">Flow<select className={field} value={flow||""} onChange={e=>setFlow((e.target.value||null) as CycleLog["flow_intensity"])}><option value="">Not recorded</option>{["spotting","light","medium","heavy"].map(f=><option key={f} value={f}>{f}</option>)}</select></label>
    {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
    <button className={solid+" w-full"} type="submit">Save period</button>
  </form></Modal>;
}

function DailyForm({date, entries, close, done}:{date:string;entries:SymptomLog[];close:()=>void;done:()=>void}) {
  const [selected,setSelected] = useState(date);
  const initial = entries.find(e=>e.log_date===date);
  const [symptoms,setSymptoms] = useState<string[]>(initial?.symptoms || []);
  const [mood,setMood] = useState(initial?.mood || "");
  const [flow,setFlow] = useState(initial?.flow || "");
  const [pain,setPain] = useState(initial?.pain_level ?? 0);
  const [energy,setEnergy] = useState(initial?.energy_level ?? 3);
  const [notes,setNotes] = useState(initial?.notes || "");
  const [sleep,setSleep] = useState(initial?.sleep_hours?.toString() ?? "");
  const [water,setWater] = useState(initial?.water_ml?.toString() ?? "");
  const [custom,setCustom] = useState("");
  const [error,setError] = useState("");
  function changeDate(d:string){const e=entries.find(e=>e.log_date===d);setSelected(d);setSymptoms(e?.symptoms||[]);setMood(e?.mood||"");setFlow(e?.flow||"");setPain(e?.pain_level??0);setEnergy(e?.energy_level??3);setNotes(e?.notes||"");setSleep(e?.sleep_hours?.toString()??"");setWater(e?.water_ml?.toString()??"");setCustom("");}
  function submit(e:FormEvent){e.preventDefault();try{saveSymptoms({symptoms,mood,flow,painLevel:pain,energyLevel:energy,notes,sleepHours:sleep===""?undefined:Number(sleep),waterMl:water===""?undefined:Number(water)},selected);done();}catch(e){setError(e instanceof Error?e.message:"Could not save entry.");}}
  return <Modal title="Daily check-in" close={close}><form onSubmit={submit} className="space-y-5">
    <label className="block text-sm font-medium">Date<input className={field+" mt-1"} type="date" required max={localDate()} value={selected} onChange={e=>changeDate(e.target.value)}/></label>
    <div><p className="mb-2 text-sm font-medium">Symptoms</p><div className="flex flex-wrap gap-2">{Array.from(new Set([...SYMPTOMS,...symptoms])).map(s=><button type="button" aria-pressed={symptoms.includes(s)} key={s} className={symptoms.includes(s)?solid:subtle} onClick={()=>setSymptoms(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev,s])}>{s}</button>)}</div></div>
    <div className="flex gap-2"><input aria-label="Custom symptom" className={field} maxLength={80} placeholder="Add another symptom" value={custom} onChange={e=>setCustom(e.target.value)}/><button type="button" className={subtle} disabled={!custom.trim()} onClick={()=>{const v=custom.trim();if(v)setSymptoms(prev=>Array.from(new Set([...prev,v])));setCustom("");}}>Add</button></div>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm font-medium">Mood<select className={field+" mt-1"} value={mood} onChange={e=>setMood(e.target.value)}><option value="">Not recorded</option>{Array.from(new Set([...MOODS,...(mood?[mood]:[])])).map(m=><option key={m}>{m}</option>)}</select></label><label className="text-sm font-medium">Flow<select className={field+" mt-1"} value={flow} onChange={e=>setFlow(e.target.value)}><option value="">Not recorded</option>{["None","Spotting","Light","Medium","Heavy"].map(m=><option key={m}>{m}</option>)}</select></label></div>
    <label className="block text-sm font-medium">Pain: {pain}/5<input aria-label="Pain level" type="range" min="0" max="5" value={pain} onChange={e=>setPain(+e.target.value)} className="mt-2 block w-full accent-plum-700"/></label>
    <label className="block text-sm font-medium">Energy: {energy}/5<input aria-label="Energy level" type="range" min="1" max="5" value={energy} onChange={e=>setEnergy(+e.target.value)} className="mt-2 block w-full accent-plum-700"/></label>
    <div className="grid grid-cols-2 gap-3"><label className="text-sm font-medium">Sleep (hours, optional)<input className={field+" mt-1"} type="number" min="0" max="24" step="0.5" value={sleep} onChange={e=>setSleep(e.target.value)}/></label><label className="text-sm font-medium">Water logged (mL)<input className={field+" mt-1"} type="number" min="0" max="100000" step="1" value={water} onChange={e=>setWater(e.target.value)} placeholder="Optional"/></label></div>
    <label className="block text-sm font-medium">Journal<textarea className={field+" mt-1"} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Anything you want to remember?"/></label>
    {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
    <button type="submit" className={solid+" w-full"}>Save check-in</button>
  </form></Modal>;
}

function Calendar({data, selected, select}:{data:TrackerData;selected:string;select:(d:string)=>void}) {
  const [month,setMonth] = useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const year=month.getFullYear(), m=month.getMonth(), count=new Date(year,m+1,0).getDate(), offset=month.getDay();
  const today=localDate();
  return <section id="calendar" className="card p-5 sm:p-6 scroll-mt-24">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Calendar</h2><div className="flex items-center gap-2"><button className={iconBtn} aria-label="Previous month" onClick={()=>setMonth(new Date(year,m-1,1))}><ChevronLeft size={17}/></button><span className="min-w-[112px] text-center text-sm font-medium">{month.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</span><button className={iconBtn} aria-label="Next month" onClick={()=>setMonth(new Date(year,m+1,1))}><ChevronRight size={17}/></button></div></div>
    <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs text-ink-muted">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}
    {Array.from({length:offset},(_,i)=><span key={"blank"+i}/>)}
    {Array.from({length:count},(_,i)=>{const d=localDate(new Date(year,m,i+1));const period=data.cycleLogs.some(l=>d>=l.start_date&&d<=(l.end_date||l.start_date));const logged=data.symptomLogs.some(l=>l.log_date===d);return <button key={d} disabled={d>today} aria-label={fmt(d)+(period?", period":"")+(logged?", check-in":"")} aria-pressed={selected===d} onClick={()=>select(d)} className={"relative min-h-10 rounded-xl border text-sm font-medium transition disabled:opacity-35 "+(selected===d?"border-plum-700 bg-plum-700 text-white":period?"border-rose-300 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200":"border-transparent hover:bg-surface-raised")+(today===d?" ring-1 ring-plum-400":"")}>{i+1}{logged&&<span className={"absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full "+(selected===d?"bg-white":"bg-plum-500")}/>}</button>;})}</div>
    <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-muted"><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-rose-300"/>Recorded period</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-plum-500"/>Daily entry</span></div>
  </section>;
}

export function DashboardClient() {
  const [data,setData] = useState<TrackerData>(EMPTY);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [selected,setSelected] = useState(()=>localDate());
  const [editor,setEditor] = useState<null|{kind:"period";date:string;entry?:CycleLog}|{kind:"daily";date:string}>(null);
  const [historyTab,setHistoryTab] = useState<"period"|"daily">("period");
  const [historyMonth,setHistoryMonth] = useState("");
  const [historyQuery,setHistoryQuery] = useState("");
  function refresh(){try{setData(readTracker());setError("");}catch{setError("Could not read browser storage. Your existing data has not been changed.");}finally{setReady(true);}}
  useEffect(()=>{refresh(); const update=()=>refresh();window.addEventListener("storage",update);return()=>window.removeEventListener("storage",update);},[]);
  useEffect(()=>{document.documentElement.classList.toggle("dark",data.theme==="dark");},[data.theme]);
  function action(fn:()=>void, message?:string){try{fn();refresh();if(message)setNotice(message);}catch(e){setError(e instanceof Error?e.message:"Could not update browser storage.");}}
  function done(){setEditor(null);refresh();setNotice("Saved on this device.");}
  function remove(kind:"period"|"daily",id:string){if(window.confirm("Delete this record?"))action(()=>deleteEntry(kind,id),"Record deleted.");}
  const today=localDate(), summary=getSummary(data,today), dayLog=data.symptomLogs.find(l=>l.log_date===selected), completed=data.dailyGoals?.[today]||[];
  const matchesMonth=(d:string)=>!historyMonth||d.startsWith(historyMonth);
  const q=historyQuery.trim().toLowerCase();
  const periodHistory=summary.periods.filter(p=>matchesMonth(p.start_date)&&(!q||[p.start_date,p.end_date,p.flow_intensity].join(" ").toLowerCase().includes(q)));
  const daily=[...data.symptomLogs].filter(p=>matchesMonth(p.log_date)&&(!q||[p.log_date,p.mood,p.flow,p.notes,...(p.symptoms||[])].join(" ").toLowerCase().includes(q))).sort((a,b)=>b.log_date.localeCompare(a.log_date));
  if(!ready)return <main className="grid min-h-dvh place-items-center text-ink-muted">Loading Pova…</main>;
  return <div className="min-h-dvh bg-base">
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <a href="#overview" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-plum-700 text-white"><Heart size={19}/></span>pova<span className="text-plum-500">.</span></a>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex"><a href="#overview">Overview</a><a href="#calendar">Calendar</a><a href="#history">History</a><a href="#analytics">Insights</a></nav>
        <div className="flex gap-2"><button aria-label={data.theme==="dark"?"Switch to light theme":"Switch to dark theme"} className={iconBtn} onClick={()=>action(()=>setTheme(data.theme==="dark"?"light":"dark"))}>{data.theme==="dark"?<Sun size={19}/>:<Moon size={19}/>}</button><Link aria-label="Cycle settings" href="/onboarding" className={iconBtn}><Settings size={19}/></Link><button className={solid} onClick={()=>setEditor({kind:"period",date:today})}><Plus size={17}/><span>Log period</span></button></div>
      </div>
      <nav className="flex justify-around border-t border-border py-2 text-xs font-semibold text-ink-muted md:hidden"><a href="#overview">Overview</a><a href="#calendar">Calendar</a><a href="#history">History</a><a href="#analytics">Insights</a></nav>
    </header>
    <main id="overview" className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-8 sm:py-10 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-ink-muted">{new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-5xl">{data.profile?.name?"Hello, "+data.profile.name:"Your cycle, your pace."}</h1></div><button className={subtle} onClick={()=>setEditor({kind:"daily",date:today})}><NotebookPen size={17}/>Daily check-in</button></div>
      {error&&<div role="alert" className="rounded-xl border border-danger/20 bg-surface p-3 text-sm text-danger">{error}</div>}
      {notice&&<div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 text-sm"><span><Check size={16} className="mr-2 inline"/>{notice}</span><button aria-label="Dismiss notice" onClick={()=>setNotice("")}><X size={16}/></button></div>}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="relative overflow-hidden rounded-[28px] bg-[#4b2947] p-6 text-white shadow-soft sm:p-8 lg:col-span-2"><div className="absolute -right-12 -top-16 h-72 w-72 rounded-full border-[42px] border-white/5"/><div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-3"><p className="text-sm text-white/75">Cycle overview</p><h2 className="text-4xl font-semibold sm:text-5xl">{summary.day===null?"Start tracking":"Day "+summary.day}</h2><p className="max-w-xs text-sm leading-relaxed text-white/80">{summary.day===null?"Log a period to view your cycle timeline.":summary.remaining!==null&&summary.remaining<0?"Estimated date has passed. Log your actual next period when it starts.":"Days since your last recorded period began."}</p><button onClick={()=>setEditor({kind:"period",date:today})} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#4b2947] hover:bg-rose-50"><Droplets size={17}/>Log period</button></div>
          <div className="grid h-40 w-40 shrink-0 place-items-center rounded-full border-[10px] border-white/20 sm:h-48 sm:w-48" style={{background:summary.day!==null?"conic-gradient(#f4b6bd "+Math.min(100,summary.day/Math.max(1,summary.average)*100)+"%,rgba(255,255,255,.10) 0)":"rgba(255,255,255,.05)",border:"none"}}><div className="grid h-[84%] w-[84%] place-items-center rounded-full bg-[#4b2947] text-center"><div><div className="text-4xl font-display font-semibold">{summary.day??"—"}</div><div className="text-xs text-white/70">Cycle day</div></div></div></div>
        </div></section>
        <section className="card flex flex-col justify-between rounded-[28px] p-6"><div className="flex items-center gap-2 text-sm text-ink-muted"><CalendarDays size={19} className="text-plum-500"/>Estimated next period</div><div className="py-4"><h2 className="text-3xl font-semibold">{summary.next?fmt(summary.next):"Not available yet"}</h2><p className="mt-2 text-sm text-ink-muted">{summary.remaining===null?"Add a period start date.":summary.remaining===0?"Estimated for today":summary.remaining<0?Math.abs(summary.remaining)+" days past estimate":summary.remaining+" days away"}</p></div><p className="border-t border-border pt-3 text-xs leading-relaxed text-ink-muted">{summary.sampleCount?("Based on "+summary.sampleCount+" recorded interval(s)."):"Uses your cycle setting or a 28-day default."} Usual period length: {data.profile?.avg_period_length??5} days. Dates are estimates, not a measure of fertility.</p></section>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[[ summary.sampleCount?"Average cycle":"Configured cycle",summary.average+" days",Activity],["Periods recorded",String(data.cycleLogs.length),Droplets],["Daily check-ins",String(data.symptomLogs.length),NotebookPen]].map(([label,val,Icon],i)=>{const MetricIcon=Icon as typeof Activity;return <div key={i} className="card p-4 sm:p-5"><MetricIcon size={20} className="mb-3 text-plum-500"/><div className="text-xl font-semibold tabular-nums">{String(val)}</div><p className="text-xs text-ink-muted">{String(label)}</p></div>})}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Calendar data={data} selected={selected} select={setSelected}/>
        <div className="space-y-4"><section className="card p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">{fmt(selected)}</h2><p className="mt-1 text-sm text-ink-muted">{dayLog?"Check-in recorded":"No daily entry yet"}</p></div><button className={iconBtn} aria-label="Edit daily entry" onClick={()=>setEditor({kind:"daily",date:selected})}><Pencil size={17}/></button></div>{dayLog&&<div className="mt-3 space-y-2 text-sm text-ink-muted"><p>{dayLog.symptoms?.join(", ")||"No symptoms selected"}</p><p>Mood: {dayLog.mood||"—"} · Pain: {dayLog.pain_level??"—"}/5 · Energy: {dayLog.energy_level??"—"}/5</p>{(dayLog.sleep_hours!==undefined||dayLog.water_ml!==undefined)&&<p>Sleep: {dayLog.sleep_hours??"—"} h · Water: {dayLog.water_ml??"—"} mL</p>}{dayLog.notes&&<p className="whitespace-pre-wrap break-words">{dayLog.notes}</p>}</div>}<div className="mt-4 grid grid-cols-2 gap-2"><button className={subtle} onClick={()=>setEditor({kind:"period",date:selected})}>Log period</button><button className={solid} onClick={()=>setEditor({kind:"daily",date:selected})}>{dayLog?"Edit check-in":"Check in"}</button></div></section>
        <section className="card p-5"><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Daily care</h2><span className="text-xs text-ink-muted">{completed.length}/{GOALS.length}</span></div><div className="mt-4 space-y-2">{GOALS.map(goal=><button key={goal} aria-pressed={completed.includes(goal)} onClick={()=>action(()=>toggleGoal(today,goal))} className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left text-sm hover:bg-surface-raised"><span className={"grid h-5 w-5 shrink-0 place-items-center rounded-md border "+(completed.includes(goal)?"border-plum-700 bg-plum-700 text-white":"border-border")}>{completed.includes(goal)&&<Check size={14}/>}</span><span className={completed.includes(goal)?"line-through text-ink-muted":""}>{goal}</span></button>)}</div></section></div>
      </div>
      <CycleAnalytics cycleLogs={data.cycleLogs} symptomLogs={data.symptomLogs}/>
      <section id="history" className="card p-5 sm:p-6 scroll-mt-24"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">History</h2><div className="flex rounded-xl border border-border p-1">{(["period","daily"] as const).map(t=><button key={t} onClick={()=>setHistoryTab(t)} aria-pressed={historyTab===t} className={"rounded-lg px-3 py-2 text-sm "+(historyTab===t?"bg-plum-700 text-white":"text-ink-muted")}>{t==="period"?"Periods":"Check-ins"}</button>)}</div></div>
      <div className="mt-4 flex flex-wrap gap-3"><label className="text-xs text-ink-muted">Filter month<input className={field+" mt-1"} type="month" value={historyMonth} onChange={e=>setHistoryMonth(e.target.value)}/></label><label className="min-w-[160px] flex-1 text-xs text-ink-muted">Search records<input className={field+" mt-1"} type="search" placeholder="Search date, symptoms or notes" value={historyQuery} onChange={e=>setHistoryQuery(e.target.value)}/></label><button className={subtle+" self-end"} onClick={()=>{setHistoryMonth("");setHistoryQuery("");}}>Reset</button></div>
      <div className="mt-4 divide-y divide-border">{historyTab==="period"?(periodHistory.length?periodHistory.map(p=><div key={p.id} className="flex items-center justify-between gap-3 py-3"><div><p className="font-medium">{fmt(p.start_date)}{p.end_date?" – "+fmt(p.end_date):""}</p><p className="text-xs text-ink-muted">{p.end_date?dayDifference(p.start_date,p.end_date)+1+" recorded days":"End not recorded"}{p.flow_intensity?" · "+p.flow_intensity:""}</p></div><div className="flex gap-2"><button aria-label="Edit period" className={iconBtn} onClick={()=>setEditor({kind:"period",date:p.start_date,entry:p})}><Pencil size={16}/></button><button aria-label="Delete period" className={iconBtn} onClick={()=>remove("period",p.id)}><Trash2 size={16}/></button></div></div>):<p className="py-5 text-sm text-ink-muted">No matching periods.</p>):(daily.length?daily.map(p=><div key={p.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="font-medium">{fmt(p.log_date)}</p><p className="truncate text-xs text-ink-muted">{p.symptoms?.join(", ")||p.mood||"Journal entry"}</p></div><div className="flex gap-2"><button aria-label="Edit daily entry" className={iconBtn} onClick={()=>setEditor({kind:"daily",date:p.log_date})}><Pencil size={16}/></button><button aria-label="Delete daily entry" className={iconBtn} onClick={()=>remove("daily",p.id)}><Trash2 size={16}/></button></div></div>):<p className="py-5 text-sm text-ink-muted">No matching daily entries.</p>)}</div></section>
      <TrackerExtras data={data} changed={refresh} checkIn={()=>setEditor({kind:"daily",date:today})}/>
      <footer className="pb-3 text-center text-xs text-ink-muted">Pova · Free to use. Cycle estimates are not medical advice or contraception.</footer>
    </main>
    {editor?.kind==="period"&&<PeriodForm date={editor.date} entry={editor.entry} close={()=>setEditor(null)} done={done}/>}
    {editor?.kind==="daily"&&<DailyForm date={editor.date} entries={data.symptomLogs} close={()=>setEditor(null)} done={done}/>}
  </div>;
}
