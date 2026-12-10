import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ListFilter, ChevronDown, Check } from "lucide-react";

export default function MultiSelectFilterPill() {
  const [open, setOpen] = useState(false);

  const [picked, setPicked] = useState([]);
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
      <button aria-expanded={open} onClick={() => {  setOpen(!open); }}
        className="flex h-10 items-center gap-2.5 rounded-full bg-[#1a73e8] px-4 text-white">
        <ListFilter size={16}/> 标签筛选 {picked.length > 0 && picked.length} <ChevronDown size={14}/>
      </button>
      {picked.length > 0 && <button aria-label="清空筛选" className="rounded-full bg-[#e8f0fe] px-2 py-1" onClick={() => { setPicked([]); root.current.querySelector("button").focus(); }}>清空</button>}
      {open && <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}
        className="absolute left-1/2 top-full mt-2 w-48 -translate-x-1/2 overflow-hidden rounded-2xl border border-[#dadce0] bg-white p-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)]">

        {["设计", "开发", "文档"].map((item,index) => <button key={item} aria-pressed={picked.includes(item)}
          onClick={() => { setPicked(picked.includes(item) ? picked.filter(x => x !== item) : [...picked, item]); }}
          className="flex h-8 w-full items-center gap-2 rounded-lg px-3 text-left hover:bg-gray-100 aria-pressed:bg-[#e8f0fe] aria-pressed:text-[#041e49]">
           {item} <span className="ml-auto text-[#1a73e8]">{picked.includes(item) ? <motion.span className="block" initial={{scale:0.6}} animate={{scale:1}} transition={{type:"spring", stiffness:420,damping:15}}><Check size={15}/></motion.span> : null}</span>
        </button>)}


      </motion.div>}
    </div>
  </div>;
}
