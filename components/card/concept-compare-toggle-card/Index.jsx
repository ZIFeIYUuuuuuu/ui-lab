import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const labels=["串行计算", "并行计算"];
export default function Diagram(){
  const [step,setStep]=useState(0);
  const tabs=<div className="flex gap-1">{labels.map((label,n)=><button key={label} aria-pressed={step===n} className="relative rounded-full px-3 py-1" onClick={()=>setStep(n)}>{step===n&&<motion.span layoutId="focus" className="absolute inset-0 rounded-full bg-[#d3e3fd]"/>}<span className="relative">{label}</span></button>)}</div>;
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="p-4">{tabs}<svg viewBox="0 0 320 72" className="h-20 w-full">{[0,1,2,3].map(n=><motion.rect key={n} width="48" height="12" rx="4" fill={n%2?"#1a73e8":"#d3e3fd"} animate={{x:step?134:32+n*62,y:step?4+n*17:30}}/>)}</svg><motion.div key={step} initial={{opacity:0}} animate={{opacity:1}} className="flex justify-between border-t border-[#dadce0] pt-3"><span>同时执行　<b>{step?4:1} 项</b></span><span>理想耗时　<b>{step?1:4} 拍</b></span></motion.div></div></article>;
}
