import React, { useState } from "react";
import { motion } from "motion/react";

export default function PulseDotThinking() {
  const [step,setStep]=useState(0);
  const labels=["思考中","生成中","已完成"];
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <button className="flex items-center gap-4" onClick={()=>setStep((step+1)%3)}>
      <span className="flex gap-1">{[0,1,2].map(i=><motion.i key={i} className="size-2 rounded-full bg-[#1a73e8]" animate={{y:step===2?0:[0,-5,0],opacity:step===2?1:[.45,1,.45]}} transition={{duration:step===1?.55:.9,repeat:step===2?0:Infinity,delay:i*.14}}/>)}</span>{labels[step]}
    </button>
  </section>;
}
