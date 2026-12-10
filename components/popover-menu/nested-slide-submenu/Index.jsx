import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Folder, ChevronDown, Check } from "lucide-react";

export default function NestedSlideSubmenu() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("文件操作");
  const [sub, setSub] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!root.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return <div className="relative h-[212px] pt-2 text-sm" ref={root}
    onKeyDown={e => { if (e.key === "Escape") { setOpen(false); root.current.querySelector("button").focus(); } }}>
    <div className="relative flex items-center justify-center gap-1" >
      <button aria-expanded={open} onClick={() => { setSub(false); setOpen(!open); }}
        className="flex h-10 items-center gap-2.5 rounded-full bg-[#1a73e8] px-4 text-white">
        <Folder size={16}/> {value} <ChevronDown size={14}/>
      </button>

      {open && <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}
        className="absolute left-1/2 top-full mt-2 w-48 -translate-x-1/2 overflow-hidden rounded-2xl border border-[#dadce0] bg-white p-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)]">
        <AnimatePresence mode="wait" initial={false}><motion.div key={String(sub)} initial={{x:sub ? 24 : -24,opacity:0}} animate={{x:0,opacity:1}} exit={{x:sub ? 24 : -24,opacity:0}} transition={{duration:0.13}}>{sub && <button className="px-3 py-2 text-[#1a73e8]" onClick={() => setSub(false)}>‹ 返回</button>}
        {(sub ? ["工作区", "归档"] : ["移动至", "最近使用"]).map((item,index) => <button key={item} aria-pressed={false}
          onClick={() => { if (item === "移动至") setSub(true); else { setValue(item); setOpen(false); } }}
          className="flex h-8 w-full items-center gap-2 rounded-lg px-3 text-left hover:bg-gray-100 aria-pressed:bg-[#e8f0fe] aria-pressed:text-[#041e49]">
           {item} <span className="ml-auto text-[#1a73e8]">{false ? <motion.span className="block" initial={{scale:0.6}} animate={{scale:1}} transition={{type:"spring", stiffness:420,damping:15}}><Check size={15}/></motion.span> : (item === "移动至" ? "›" : null)}</span>
        </button>)}

        </motion.div></AnimatePresence>
      </motion.div>}
    </div>
  </div>;
}
