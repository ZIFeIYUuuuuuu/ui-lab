import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function BellRingNotifyToggle() {
  const [on, setOn] = useState(false);
  const label = on ? "通知已开" : "通知已关";
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-pressed={on} aria-label="通知铃铛摇摆开关"
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#ffffff",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] min-w-32 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.g animate={{rotate:on ? [0,-16,13,-8,4,0] : 0}} style={{transformOrigin:"50% 15%"}}><path d="M5 16c2-2 1-6 2-9a5.4 5.4 0 0 1 10 0c1 3 0 7 2 9l1 1H4ZM10 20q2 3 4 0"/></motion.g>{on ? <circle cx="20" cy="4" r="3" fill="#1a73e8" stroke="none"/> : <path d="m3 2 18 19" />}
      </svg>
      <span>{label}</span>
    </motion.button>
  </MotionConfig>;
}
