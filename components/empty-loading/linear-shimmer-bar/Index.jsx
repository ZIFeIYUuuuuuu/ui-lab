import React, { useState } from "react";
import { motion } from "motion/react";

export default function LinearShimmerBar() {
  const [exact,setExact]=useState(false);
  const [value,setValue]=useState(0);
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <div className="flex justify-between items-center"><span>{exact?'精确进度':'不确定进度'}</span><button onClick={()=>setExact(!exact)}>切换模式</button></div>
    <div role="progressbar" aria-label="加载进度" aria-valuenow={exact?value:undefined} className="my-5 h-1.5 w-64 overflow-hidden rounded-full bg-[#e8f0fe]"><motion.div key={String(exact)} className="h-full rounded-full bg-[#1a73e8]" animate={exact?{width:value+'%'}:{width:'40%',x:['-100%','250%']}} transition={exact?{duration:.25}:{duration:1.25,repeat:Infinity}}/></div>
    {exact&&<div className="flex items-center justify-between"><output>{value}%</output><button onClick={()=>setValue(Math.min(100,value+25))}>+25%</button><button onClick={()=>setValue(0)}>重置</button></div>}
  </section>;
}
