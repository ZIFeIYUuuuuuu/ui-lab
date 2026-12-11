import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useTransform, useMotionValue } from "motion/react";
import { RefreshCw } from "lucide-react";

export default function PullToRefreshDrop() {
  const [stamp,setStamp]=useState("等待刷新");
  const [busy,setBusy]=useState(false);
  const y=useMotionValue(0);
  const stretch=useTransform(y,[0,55],[.7,1.28]);
  const timer=useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function refresh(){
    if(busy) return;
    setBusy(true);
    animate(y,35);
    timer.current=setTimeout(()=>{
      setStamp(new Date().toLocaleTimeString()); setBusy(false);
      animate(y,0,{type:"spring"});
    },700);
  }
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <header className="flex justify-between items-center">最近动态<button onClick={refresh} disabled={busy}>刷新</button></header>
    <div className="relative mt-3 h-24 overflow-hidden rounded-xl bg-[#e8f0fe]">
      <motion.div className="absolute inset-x-0 top-2 flex justify-center text-[#1a73e8]" animate={{rotate:busy?360:0}} transition={{repeat:busy?Infinity:0,duration:.65}}><motion.span style={{scaleY:busy?1:stretch,borderRadius:"50% 50% 50% 16%"}} className="bg-[#1a73e8] p-1 text-white"><RefreshCw size={16}/></motion.span></motion.div>
      <motion.div drag={busy?false:"y"} dragConstraints={{top:0,bottom:60}} dragElastic={0} dragMomentum={false} style={{y,touchAction:"none"}} onDragEnd={()=>y.get()>40?refresh():animate(y,0,{type:"spring"})} className="relative h-full rounded-xl border border-[#dadce0] bg-white p-4 cursor-grab"><strong>工作区动态</strong><small className="block text-gray-600" aria-live="polite">{busy?"刷新中":stamp} · 下拉刷新</small></motion.div>
    </div>
  </section>;
}
