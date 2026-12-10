import React, { useState } from "react";
import { motion } from "motion/react";
const panel = "rounded-2xl border border-[#dadce0] bg-white px-6 py-5";

export default function Demo(){
  const [annual,setAnnual]=useState(false);
  return <div className={panel+" grid justify-items-center gap-4"}><div className="flex rounded-full border border-[#dadce0] p-1">{['月付','年付'].map((label,i)=><button className="rounded-full px-4 py-1" style={{background:annual===Boolean(i)?'#e8f0fe':'white'}} key={label} onClick={()=>setAnnual(Boolean(i))} aria-pressed={annual===Boolean(i)}>{label}</button>)}</div>
    <output aria-label={annual?'¥249':'¥29'} className="flex items-center text-5xl tabular-nums"><span>¥</span>{(annual?'249':' 29').split('').map((digit,i)=><motion.span key={i} aria-hidden className="relative block h-14 overflow-hidden" animate={{width:digit===' '?0:30}}>
    <motion.span className="absolute left-0 top-0" animate={{y:-Number(digit)*56}} transition={{type:'spring',stiffness:100,damping:20}}>{Array.from({length:10},(_,j)=><span className="block h-14 leading-14" key={j}>{j}</span>)}</motion.span></motion.span>)}</output></div>
}
