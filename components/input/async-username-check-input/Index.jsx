import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";

export default function AsyncUsernameCheckInput() {
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState("idle");
  function edit(next) {
    setPhase("idle");
    setValue(next);
  }
  useEffect(() => {
    if (!value.trim()) return;
    const start = setTimeout(() => setPhase("checking"), 300);
    const finish = setTimeout(() => setPhase("done"), 800);
    return () => { clearTimeout(start); clearTimeout(finish); };
  }, [value]);
  const taken = ["admin","alex"].includes(value.trim().toLowerCase());
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <label className="text-lg font-medium" htmlFor="user">选择用户名</label>
    <input id="user" className="w-full rounded-xl border border-[#dadce0] px-3 py-2 outline-[#1a73e8]" placeholder="例如 alex" value={value} onChange={e => edit(e.target.value)} />
    <div role="status" className="min-h-6">{phase === "checking" ? <><LoaderCircle size={16} className="inline animate-spin text-[#1a73e8]" /> 正在查重</> : phase === "done" ? taken ? "已被占用，试试这些名字" : <span className="text-[#1a73e8]"><Check className="inline" size={18}/> 用户名可用</span> : "输入用户名以检查可用性"}</div>
    {phase === "done" && taken && <motion.div initial={{y:5}} animate={{y:0}} className="flex gap-2">{["_lab","_studio"].map(s => <button className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#041e49]" key={s} onClick={() => edit(value.trim()+s)}>{value.trim()+s}</button>)}</motion.div>}
  </section>;
}
