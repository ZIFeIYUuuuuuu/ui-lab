import React, { useState } from "react";
import { motion } from "motion/react";
const panel = "rounded-2xl border border-[#dadce0] bg-white px-6 py-5";

export default function Demo(){
  const [value,setValue]=useState(0),[hover,setHover]=useState(null);
  const shown=hover??value;
  return <div className={panel+" text-center"}><div className="flex" onPointerLeave={()=>setHover(null)}>{[1,2,3,4,5].map(i=><button key={i} aria-label={i+' 星'} aria-pressed={value===i} onPointerEnter={()=>setHover(i)} onFocus={()=>setHover(i)} onBlur={()=>setHover(null)} onClick={()=>setValue(i)} className="p-1">
    <motion.span className="block text-4xl" style={{WebkitTextStroke: shown>=i?'1px #1a73e8':'1.5px #747b83'}} initial={false} animate={{scale:shown>=i?[1,1.16,1]:1,color:shown>=i?'#1a73e8':'#f1f3f4'}} transition={{duration:.32,delay:i*.024}}>★</motion.span></button>)}</div>
    <p aria-live="polite" className="mt-3 text-sm text-[#5f6368]">{['选择评分','很不满意','不太满意','一般','满意','非常满意'][shown]}</p></div>
}
