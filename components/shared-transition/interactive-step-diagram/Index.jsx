import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const labels=["提示词", "编码", "逐步去噪", "成品图"];
export default function Diagram(){
  const [step,setStep]=useState(0);
  const tabs=<div className="flex gap-1">{labels.map((label,n)=><button key={label} aria-pressed={step===n} className="relative rounded-full px-3 py-1" onClick={()=>setStep(n)}>{step===n&&<motion.span layoutId="focus" className="absolute inset-0 rounded-full bg-[#d3e3fd]"/>}<span className="relative">{label}</span></button>)}</div>;
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="p-4"><h2 className="font-semibold">文字到图像</h2><svg viewBox="0 0 320 48" className="my-2 h-14 w-full"><path d="M40 24H280" stroke="#dadce0"/><motion.path d="M40 24H280" stroke="#1a73e8" animate={{pathLength:step/3}}/>{labels.map((s,n)=><g key={s}><circle cx={40+n*80} cy="24" r="15" fill="#e8f0fe"/><text x={40+n*80} y="29" textAnchor="middle">{n+1}</text></g>)}<motion.rect width="36" height="36" y="6" rx="12" fill="none" stroke="#1a73e8" animate={{x:22+80*step}}/></svg>{tabs}<div className="mt-4 flex justify-between"><motion.p key={step} initial={{opacity:0}} animate={{opacity:1}}>{["用文字描述想看到的场景。","把文字转换成数值表示。","依据文字反复估计并移除噪声。","将潜在表示解码为像素。"][step]}</motion.p><button onClick={()=>setStep((step+1)%4)}>下一步 →</button></div></div></article>;
}
