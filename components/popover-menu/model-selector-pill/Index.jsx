import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ChevronDown, Check } from "lucide-react";

const spring = { type: "spring", stiffness: 400, damping: 29 };
const pop = { initial: { opacity: 0, scale: .9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: .92 }, transition: spring };
const pill = "flex cursor-pointer items-center gap-3 rounded-full border border-blue-100 bg-white px-5 py-2.5 font-medium text-[#0b57d0] shadow-sm hover:bg-blue-50";

const models = [["Flash 2.5","快速响应"],["Pro 2.5","深度推理"],["Flash Lite","轻量任务"]];
export default function ModelSelector() {
  const [selected, select] = useState(0);
  const [open, toggle] = useState(false);
  const trigger = React.useRef(null);
  function close() { toggle(false); trigger.current.focus(); }
  return <div className="relative flex h-52 items-end justify-center" onKeyDown={e => { if (e.key === "Escape") close(); }}>
    <button ref={trigger} aria-expanded={open} onClick={() => toggle(!open)} className={pill}><Sparkles size={17}/>{models[selected][0]}<ChevronDown size={15}/></button>
    <AnimatePresence>{open && <motion.div {...pop} className="absolute bottom-13 w-60 origin-bottom rounded-3xl bg-white p-2 shadow-lg ring-1 ring-blue-100">
      {models.map(([name, label], i) => <button key={name} aria-pressed={selected === i} onClick={() => { select(i); close(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-blue-50"><b>{name}</b><small className="text-slate-500">{label}</small>{selected === i && <Check size={16} color="#1a73e8"/>}</button>)}
    </motion.div>}</AnimatePresence>
  </div>;
}
