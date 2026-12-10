import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function PadlockUnlockToggle() {
  const [on, setOn] = useState(false);
  const label = on ? "已解锁" : "已锁定";
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-pressed={on} aria-label="锁定状态"
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#f1f3f4",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] min-w-32 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d="M7 12V8a5 5 0 0 1 10 0v3" animate={{y:on?-3:0,rotate:on?-13:0}} transition={spring}/><rect x="4" y="11" width="16" height="11" rx="3" fill={on?"#d3e3fd":"#f1f3f4"}/><path d="M12 15v3"/>
      </svg>
      <span>{label}</span>
    </motion.button>
  </MotionConfig>;
}
