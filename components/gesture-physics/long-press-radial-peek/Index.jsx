import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Sparkles } from "lucide-react";

export default function LongPressRadialPeek() {
  const [open,setOpen]=useState(false),[last,setLast]=useState("长按或点击预览");
  const timer=useRef();
  useEffect(()=>{function key(e){if(e.key==="Escape")setOpen(false);}window.addEventListener("keydown",key);return ()=>{clearTimeout(timer.current);window.removeEventListener("keydown",key);};},[]);
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <div className="relative grid h-36 place-items-center">
      <motion.button whileTap={{scale:0.86}} transition={{duration:.38}} aria-label="快捷预览" aria-expanded={open} style={{background:"#1a73e8",color:"white",padding:14}} onPointerDown={()=>{timer.current=setTimeout(()=>setOpen(true),380);}} onPointerUp={()=>clearTimeout(timer.current)} onPointerCancel={()=>clearTimeout(timer.current)} onPointerLeave={()=>clearTimeout(timer.current)} onClick={()=>setOpen(true)}><Sparkles/></motion.button>
      {open&&["收藏","分享","转发"].map((a,i)=><motion.button key={a} initial={{opacity:0}} animate={{opacity:1,x:[-78,0,78][i],y:[-15,-52,-15][i]}} className="absolute" onClick={()=>{setLast("已"+a);setOpen(false);}}>{a}</motion.button>)}
      <small className="absolute bottom-0" aria-live="polite">{last}</small>
    </div>
  </section>;
}
