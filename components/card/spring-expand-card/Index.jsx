import React, { useState, useId, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { BookOpen, Plus, X } from "lucide-react";

export default function ExpandCard() {
  const [open,setOpen]=useState(false), [saved,setSaved]=useState(false);
  const id=useId(), trigger=useRef(null);
  function close(){ setOpen(false); requestAnimationFrame(()=>trigger.current?.focus()); }
  useEffect(()=>{
    if (!open) return;
    const esc=e=>{if(e.key==="Escape") close();};
    window.addEventListener("keydown",esc); return ()=>window.removeEventListener("keydown",esc);
  },[open]);
  const shared={layoutId:id,transition:{type:"spring",stiffness:360,damping:32},className:"rounded-3xl border border-blue-100 bg-white p-5 shadow-sm"};
  return open ? <motion.section {...shared} className={shared.className+" w-80"}>
    <div className="flex items-center justify-between text-blue-600"><BookOpen/><button autoFocus aria-label="关闭" onClick={close}><X size={20}/></button></div>
    <h2 className="mt-3 text-xl font-semibold">蓝调手记</h2><p className="my-3 text-sm text-slate-500">收录晴空、玻璃与水面上的三种蓝色，作为下一次创作的配色参考。</p>
    <button onClick={()=>setSaved(!saved)} aria-pressed={saved} className="rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#0b57d0]">{saved?"已收藏":"收藏手记"}</button>
  </motion.section> : <motion.button {...shared} ref={trigger} onClick={()=>setOpen(true)} className={shared.className+" flex items-center gap-4"}><BookOpen className="text-blue-600"/>蓝调手记<Plus size={16}/></motion.button>;
}
