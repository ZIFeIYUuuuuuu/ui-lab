import React, { useState } from "react";
import { motion } from "motion/react";
const panel = "rounded-2xl border border-[#dadce0] bg-white px-6 py-5";
const pill = "cursor-pointer rounded-full border border-[#dadce0] bg-white px-4 py-2 text-sm";

export default function Demo(){
  const [point,setPoint]=useState(null),[full,setFull]=useState(false);
  const phrase="让好奇心带你去远方";
  return <div className={panel+" text-center"}><div className="relative mb-5 text-3xl tracking-wide text-[#b4b8be]" onPointerLeave={()=>setPoint(null)} onPointerMove={e=>{
    const r=e.currentTarget.getBoundingClientRect();setPoint([e.clientX-r.left,e.clientY-r.top])
  }}>{phrase}<motion.span aria-hidden className="absolute inset-0 text-[#1a73e8]" animate={{opacity:full||point?1:0}} style={{maskImage:full?'none':`radial-gradient(circle at ${point?.[0]||0}px ${point?.[1]||0}px, black 25px, transparent 78px)`}}>{phrase}</motion.span></div>
  <button className={pill} aria-pressed={full} onClick={()=>setFull(!full)}>{full?'恢复聚光':'全部显影'}</button></div>
}
