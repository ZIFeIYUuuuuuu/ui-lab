import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CircleDot, ChevronDown, Check } from "lucide-react";

export default function StatusDotPicker() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("进行中");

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
        <CircleDot size={16}/> {value} <ChevronDown size={14}/>
      </button>

      {open && <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}}
        className="absolute left-1/2 top-full mt-2 w-48 -translate-x-1/2 overflow-hidden rounded-2xl border border-[#dadce0] bg-white p-1.5 shadow-[0_4px_16px_rgba(15,23,42,0.08)]">

        {["进行中", "待评审", "已完成", "已暂停"].map((item,index) => <button key={item} aria-pressed={value === item}
          onClick={() => { setValue(item); setOpen(false); }}
          className="flex h-8 w-full items-center gap-2 rounded-lg px-3 text-left hover:bg-gray-100 aria-pressed:bg-[#e8f0fe] aria-pressed:text-[#041e49]">
          <i className="size-2 rounded-full" style={{background:["#1a73e8","#e6a300","#188038","#80868b"][index]}}/> {item} <span className="ml-auto text-[#1a73e8]">{value === item ? <motion.span className="block" initial={{scale:0.6}} animate={{scale:1}} transition={{type:"spring", stiffness:420,damping:15}}><Check size={15}/></motion.span> : null}</span>
        </button>)}


      </motion.div>}
    </div>
  </div>;
}
