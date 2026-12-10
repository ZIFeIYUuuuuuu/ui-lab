import React, { useState } from "react";
import { motion } from "motion/react";
import { Aperture as Icon } from "lucide-react";

function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return [(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1];
}

export default function DarkDualGlowCard() {
  const [p,set] = useState([0,0]);
  const [locked,lock] = useState(false);
  return <motion.button aria-pressed={locked} onClick={()=>lock(!locked)} onPointerMove={e=>{if(!locked)set(point(e))}} className="flex h-44 w-72 flex-col justify-between rounded-3xl border border-white/25 p-6 text-left text-white shadow-xl" style={{backgroundImage:`radial-gradient(at ${35+p[0]*30}% ${32+p[1]*25}%,#93c5fd80,transparent 55%),radial-gradient(at ${80-p[0]*18}% ${78-p[1]*18}%,#818cf880,transparent 58%),repeating-linear-gradient(3deg,#20293a 0 1px,#1b2232 2px 3px)`}}>
    <Icon size={32}/><span className="font-medium tracking-wide">{locked?"光源已锁定":"跟随光源"}</span></motion.button>;
}
