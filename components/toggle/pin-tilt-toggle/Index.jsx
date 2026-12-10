import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function PinTiltToggle() {
  const [on, setOn] = useState(false);
  const label = on ? "已置顶" : "置顶";
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-pressed={on} aria-label="图钉置顶倾斜开关"
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#ffffff",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] min-w-32 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.g animate={{rotate:on?0:45,y:on?1:-1}} style={{transformOrigin:"center"}} transition={spring}><path d="M7 3h10l-2 3v5l3 3v1H6v-1l3-3V6ZM12 15v7"/></motion.g>
      </svg>
      <span>{label}</span>
    </motion.button>
  </MotionConfig>;
}
