import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Fingerprint } from "lucide-react";

export default function BiometricScanConfirm() {
  const [phase,setPhase] = useState("ready");
  useEffect(() => {
    if (phase !== "scan") return;
    const timer = setTimeout(() => setPhase("done"), 600);
    return () => clearTimeout(timer);
  }, [phase]);
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <div className="grid justify-items-center gap-4 py-3">
      <button aria-label="扫描指纹" disabled={phase!=="ready"} onPointerDown={()=>setPhase("scan")} onClick={()=>setPhase("scan")} className="relative grid size-16 place-items-center rounded-full bg-[#1a73e8] text-white">
        {phase==="scan" && [0,0.15].map(delay=><motion.i key={delay} className="pointer-events-none absolute inset-0 rounded-full border border-[#1a73e8]" animate={{scale:[1,1.6],opacity:[0.9,0]}} transition={{duration:0.45,delay,repeat:Infinity}}/>)}
        <motion.span key={phase} initial={{opacity:0.6}} animate={{opacity:1}}>{phase==="done"?<Check size={31}/>:<Fingerprint size={31}/>}</motion.span></button>
      <h2 role="status" className="text-lg font-medium">{phase==="done"?"身份已确认":phase==="scan"?"正在扫描":"点击验证指纹"}</h2>
      {phase==="done" && <button className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#041e49]" onClick={()=>setPhase("ready")}>重置</button>}
    </div>
  </section>;
}
