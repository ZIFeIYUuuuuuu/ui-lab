import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Files } from "lucide-react";

export default function RubberBandScrollList() {
  const y=useMotionValue(0);
  const [offset,setOffset]=useState(0);
  useEffect(()=>y.on("change",v=>setOffset(Math.round(v))),[y]);
  function settle(){animate(y,0,{type:"spring",stiffness:290,damping:18});}
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <header className="mb-2 flex items-center justify-between">近期文件 <span className="text-sm tabular-nums text-[#1a73e8]">{offset} px</span></header>
    <div className="overflow-hidden rounded-xl bg-[#e8f0fe]"><motion.ul tabIndex={0} aria-label="上下拖动或按方向键" onKeyDown={e=>{if(["ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();y.set(e.key==="ArrowUp"?-22:22);settle();}}} drag="y" dragConstraints={{top:0,bottom:0}} dragElastic={.28} dragMomentum={false} onDragEnd={settle} style={{y,touchAction:"none"}} className="cursor-grab rounded-xl border border-[#dadce0] bg-white px-3">{["界面草图","组件规范","交互说明","交付清单"].map(name=><li key={name} className="flex items-center gap-2 border-b border-[#dadce0] py-1.5 text-sm last:border-0"><Files size={15} color="#1a73e8"/>{name}</li>)}</motion.ul></div>
  </section>;
}
