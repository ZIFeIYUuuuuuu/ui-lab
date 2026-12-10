import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function VolumeLevelCycleButton() {
  const [level, setLevel] = useState(0);
  const on = level > 0;
  const label = ["静音", "低音", "高音"][level];
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-label={`切换音量，当前${label}`}
      onClick={() => setLevel(value => (value + 1) % 3)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#ffffff",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] min-w-32 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 9h4l5-4v14l-5-4H2Z"/>{["M15 9q3 3 0 6","M18 5q7 7 0 14"].map((d,i)=><motion.path key={d} d={d} animate={{opacity:level>i?1:0,pathLength:level>i?1:0}} transition={spring}/>)}{!level && <path d="m15 10 5 5m0-5-5 5"/>}
      </svg>
      <span>{label}</span>
    </motion.button>
  </MotionConfig>;
}
