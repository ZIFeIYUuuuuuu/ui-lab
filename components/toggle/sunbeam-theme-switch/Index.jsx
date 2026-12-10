import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function SunbeamThemeSwitch() {
  const [on, setOn] = useState(false);
  const label = on ? "浅色主题" : "深色主题";
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-pressed={on} aria-label={label}
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#344054":"#ffffff",color:on?"#ffffff":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] size-12 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.g animate={{rotate:on?90:0,scale:on?0:1}} style={{transformOrigin:"12px 12px"}}><circle cx="12" cy="12" r="4"/>{Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45} 12 12)`} d="M12 2v3"/>)}</motion.g><motion.path d="M19.8 14.5A8.3 8.3 0 0 1 9.5 4.2a8.4 8.4 0 1 0 10.3 10.3Z" animate={{opacity:on?1:0,scale:on?1:0.6}} style={{transformOrigin:"center"}}/>
      </svg>
      
    </motion.button>
  </MotionConfig>;
}
