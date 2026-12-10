import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { UserRound, Plus, Check } from "lucide-react";

const surface = "border border-[#dadce0] bg-white text-[#202124]";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function AvatarProfileHovercard() {
  const [open, setOpen] = useState(false);
  const [follow, setFollow] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function schedule(value, delay) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(value), delay);
  }
  const avatar = <span className="grid size-8 place-items-center rounded-full bg-[#d3e3fd] text-[#185abc]"><UserRound size={18}/></span>;
  return <Stage><div className="relative -translate-y-9" onMouseEnter={() => schedule(true,150)} onMouseLeave={() => schedule(false,180)} onFocus={() => schedule(true,0)} onBlur={e => {if (!e.currentTarget.contains(e.relatedTarget)) schedule(false,180)}} onKeyDown={e => {if(e.key === "Escape") schedule(false,0)}}>
    <button aria-expanded={open} className={surface+" flex items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm"} onClick={() => schedule(true,0)}>{avatar}林予安</button>
    <AnimatePresence>{open && <motion.section {...rise} aria-label="作者名片" className={surface+" absolute top-full left-1/2 mt-2 flex w-64 -translate-x-1/2 items-center gap-3 rounded-2xl p-4"}>
      {avatar}<div className="grow text-sm">林予安<p className="text-xs text-[#5f6368]">产品设计师</p></div>
      <button aria-pressed={follow} onClick={() => setFollow(!follow)} className="flex items-center gap-1 rounded-full bg-[#e8f0fe] px-2 py-1.5 text-xs text-[#185abc]">{follow ? <Check size={13}/> : <Plus size={13}/>}{follow ? "已关注" : "关注"}</button>
    </motion.section>}</AnimatePresence></div></Stage>;
}
