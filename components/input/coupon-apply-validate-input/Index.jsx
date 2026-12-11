import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";

export default function CouponApplyValidateInput() {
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
  const applied = phase==="done" && value.trim().toUpperCase()==="LAB20";
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <header className="flex items-center justify-between"><label className="text-lg font-medium" htmlFor="coupon">订单优惠</label><button className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#041e49]" onClick={()=>{if(value!=="LAB20")edit("LAB20")}}>LAB20</button></header>
    <input id="coupon" className="w-full rounded-xl border border-[#dadce0] px-3 py-2 outline-[#1a73e8]" placeholder="输入优惠码" value={value} onChange={e=>edit(e.target.value)}/>
    <div role="status" className="min-h-7">{applied?<motion.span className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#041e49] inline-block" initial={{scale:0.75}} animate={{scale:1}} transition={{type:"spring"}}>已立减 ¥20</motion.span>:phase==="checking"?<><LoaderCircle size={16} className="inline animate-spin text-[#1a73e8]" /> 核验中</>:phase==="done"?"优惠码无效":"可使用上方体验码"}</div>
    <div className="flex items-center justify-between border-t border-[#dadce0] pt-2"><span>折后价</span><span className="overflow-hidden text-2xl font-medium"><motion.span key={applied} initial={{y:20}} animate={{y:0}} className="block">{applied?"¥28":"¥48"}</motion.span></span></div>
  </section>;
}
