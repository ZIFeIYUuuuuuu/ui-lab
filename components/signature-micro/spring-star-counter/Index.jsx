import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star } from "lucide-react";

const spring = { type: "spring", stiffness: 400, damping: 29 };
const pill = "flex cursor-pointer items-center gap-3 rounded-full border border-transparent bg-[#d3e3fd] px-5 py-2.5 font-medium text-[#041e49] shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:bg-[#c2d7fa]";

export default function StarCounter() {
  const [on, toggle] = useState(false);
  return <button aria-pressed={on} onClick={() => toggle(!on)} className={pill}>
    <span className="relative grid place-items-center"><motion.span key={String(on)} initial={{scale:.65,rotate:-20}} animate={{scale:1,rotate:0}} transition={spring}><Star size={21} fill={on?"currentColor":"none"}/></motion.span>
      {on && Array.from({length:6},(_,i) => <motion.i key={i} className="absolute size-1 rounded-full bg-[#0b57d0]" initial={{opacity:1}} animate={{x:Math.cos(i*Math.PI/3)*27,y:Math.sin(i*Math.PI/3)*27,opacity:0}} transition={{duration:.5}}/>)}</span>
    Star<span className="relative h-6 w-14 overflow-hidden border-l border-[#dadce0] text-right tabular-nums"><AnimatePresence initial={false}><motion.span key={String(on)} initial={{y:on?24:-24}} animate={{y:0}} exit={{y:on?24:-24}} transition={spring} className="absolute inset-0">{on?"1,285":"1,284"}</motion.span></AnimatePresence></span>
  </button>;
}
