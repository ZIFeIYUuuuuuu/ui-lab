import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { Bell, X } from "lucide-react";

const primary = "flex items-center gap-2 rounded-full bg-[#1a73e8] px-5 py-2.5 text-sm text-white disabled:opacity-60";
const bottom = "absolute bottom-2 flex items-center gap-4 rounded-full px-4 py-2.5 text-sm";
const surface = "border border-[#dadce0] bg-white text-[#202124]";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function CountdownBarToast() {
  const [remaining, setRemaining] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = remaining > 0;
  useEffect(() => {
    if (!active || paused) return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(), elapsed = now - previous;
      previous = now;
      setRemaining(value => Math.max(0, value - elapsed));
    }, 40);
    return () => clearInterval(timer);
  }, [active, paused]);
  return <Stage><button className={primary} onClick={() => {setPaused(false); setRemaining(4000)}}><Bell size={16}/>显示通知</button>
    <AnimatePresence>{active && <motion.div {...rise} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className={bottom + " " + surface + " overflow-hidden rounded-xl!"}>
      <span role="status">更改已保存</span><button aria-label="关闭通知" onClick={() => setRemaining(0)}><X size={16}/></button>
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#1a73e8]" style={{transform:"scaleX("+remaining/4000+")"}}/>
    </motion.div>}</AnimatePresence></Stage>;
}
