"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, ShieldCheck } from "lucide-react";
import { readTracker, saveProfile } from "@/lib/local-tracker";

export default function CycleSettings() {
  const router=useRouter();
  const [name,setName]=useState("");
  const [cycle,setCycle]=useState(28);
  const [period,setPeriod]=useState(5);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{try{const p=readTracker().profile;setName(p?.name||"");setCycle(p?.avg_cycle_length||28);setPeriod(p?.avg_period_length||5);document.documentElement.classList.toggle("dark",readTracker().theme==="dark");setReady(true);}catch{setError("Could not read local settings.");}},[]);
  function submit(e:FormEvent){e.preventDefault();try{if(!Number.isInteger(cycle)||!Number.isInteger(period)||cycle<15||cycle>60||period<1||period>15||period>cycle)throw new Error("Enter valid cycle and period lengths.");const p=readTracker().profile;saveProfile({name:name.trim()||null,date_of_birth:p?.date_of_birth??null,height_cm:p?.height_cm??null,weight_kg:p?.weight_kg??null,avg_cycle_length:cycle,avg_period_length:period},"");router.push("/dashboard");}catch(e){setError(e instanceof Error?e.message:"Could not save settings.");}}
  const field="mt-2 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-plum-400";
  return <main className="pova-settings-screen min-h-dvh bg-base"><div className="mx-auto max-w-lg space-y-5">
    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-ink-muted"><ArrowLeft size={18}/>Back to dashboard</Link>
    <div className="card rounded-[28px] p-4 sm:p-8"><div className="mb-6"><span className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-plum-700 text-white"><Heart size={22}/></span><h1 className="text-3xl font-semibold">Cycle settings</h1><p className="mt-2 text-sm text-ink-muted">Choose your starting parameters. Recorded cycle history takes priority for estimates.</p></div>
    <form onSubmit={submit} className="space-y-5"><label className="block text-sm font-medium">Name (optional)<input className={field} value={name} maxLength={80} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>
    <label className="block text-sm font-medium">Usual cycle length (days)<input className={field} type="number" min="15" max="60" required value={cycle} onChange={e=>setCycle(Number(e.target.value))}/></label>
    <label className="block text-sm font-medium">Usual period length (days)<input className={field} type="number" min="1" max="15" required value={period} onChange={e=>setPeriod(Number(e.target.value))}/></label>
    {error&&<p role="alert" className="text-sm text-danger">{error}</p>}
    <button disabled={!ready} type="submit" className="w-full rounded-xl bg-plum-700 py-3 text-sm font-semibold text-white hover:bg-plum-900 disabled:opacity-50">Save settings</button></form>
    <p className="mt-5 flex items-center gap-2 text-xs text-ink-muted"><ShieldCheck size={16}/>Saved on this browser only.</p></div>
    </div></main>;
}
