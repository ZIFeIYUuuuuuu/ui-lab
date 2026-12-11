import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";

export default function DomainAvailabilityChecker() {
  const [value,setValue] = useState("");
  const [step,setStep] = useState(0);
  const [selected,setSelected] = useState("");
  const suffixes = [".ai",".dev",".app"];
  useEffect(() => {
    if (!value) return;
    const timers = suffixes.map((_,i)=>setTimeout(()=>setStep(i+1),420*(i+1)));
    return ()=>timers.forEach(clearTimeout);
  },[value]);
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <label className="text-lg font-medium" htmlFor="domain">查找域名</label>
    <input id="domain" placeholder="输入域名前缀" className="w-full rounded-xl border border-[#dadce0] px-3 py-2 outline-[#1a73e8]" value={value} onChange={e=>{const next=e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,""); if(next!==value){setValue(next);setStep(0);setSelected("");}}}/>
    <div className="flex gap-2">{suffixes.map((s,i)=>{
      const done=value && step>i;
      const taken=["admin","google","studio"].includes(value) && i===0;
      return <motion.button whileTap={{scale:0.96}} key={s} disabled={!done||taken} aria-pressed={selected===s} className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#041e49] flex-1 aria-pressed:ring-2" onClick={()=>setSelected(s)}>{s}<small className="block">{done?taken?"已占用":"可用":value&&step===i?<LoaderCircle size={16} className="inline animate-spin text-[#1a73e8]" />:"待查询"}</small></motion.button>;
    })}</div><span role="status" className="truncate">{selected?value+selected:"选择可用后缀"}</span>
  </section>;
}
