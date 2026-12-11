import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Mail } from "lucide-react";

export default function SwipeRowActions() {
  const x=useMotionValue(0);
  const [status,setStatus]=useState("");
  const [open,setOpen]=useState(false);
  function slide(value){setOpen(value<0);animate(x,value,{type:"spring",damping:28,stiffness:300});}
  function apply(value){setStatus(value);slide(0);}
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <header className="flex justify-between items-center">收件箱<button onClick={()=>status?apply(""):slide(open?0:-134)}>{status?"恢复":"更多操作"}</button></header>
    <div className="relative mt-4 overflow-hidden rounded-xl bg-[#e8f0fe]">
      <div className="absolute inset-y-0 right-2 flex items-center gap-1">{["置顶","归档"].map(a=><button key={a} onClick={()=>apply("已"+a)}>{a}</button>)}</div>
      <motion.div drag={status?false:"x"} style={{x,touchAction:"pan-y"}} dragConstraints={{left:-134,right:0}} dragElastic={0} dragMomentum={false} onDragEnd={()=>slide(x.get()<-60?-134:0)} className="relative flex items-center gap-3 rounded-xl border border-[#dadce0] bg-white p-4"><Mail color="#1a73e8"/><span aria-live="polite">{status||"设计评审"}<small className="block text-gray-600">{status?"操作已完成":"左滑查看操作"}</small></span></motion.div>
    </div>
  </section>;
}
