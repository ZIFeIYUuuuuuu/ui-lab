import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Fingerprint, ReceiptText } from "lucide-react";

export default function OneTapPayProcessCard() {
  const [phase,setPhase] = useState("ready");
  useEffect(() => {
    if (phase !== "scan") return;
    const timer = setTimeout(() => setPhase("done"), 650);
    return () => clearTimeout(timer);
  }, [phase]);
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <motion.div layout className="grid gap-3" aria-live="polite">
      <div className="flex items-center justify-between text-[#1a73e8]"><h2 className="text-lg font-medium">{phase==="done"?"支付成功":"订单结算"}</h2><ReceiptText size={20}/></div>
      <div className="flex items-baseline justify-between border-b border-[#dadce0] pb-3"><span>{phase==="done"?"实付金额":"订单金额"}</span><strong className="text-3xl font-medium">¥48</strong></div>
      {phase==="done" && <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}}>电子收据 · 单次体验</motion.div>}
      <button className="rounded-full bg-[#1a73e8] px-4 py-2 text-white" disabled={phase==="scan"} onClick={()=>setPhase(phase==="done"?"ready":"scan")}>{phase==="ready"?"确认支付 ¥48":phase==="scan"?<><Fingerprint className="inline animate-pulse"/> 正在识别</>:"再次体验"}</button>
    </motion.div>
  </section>;
}
