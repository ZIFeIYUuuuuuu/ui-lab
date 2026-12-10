import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Eye, EyeOff } from "lucide-react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function EyeBlinkVisibilityToggle() {
  const [on, setOn] = useState(false);
  const label = on ? "隐藏密钥" : "显示密钥";
  return <MotionConfig reducedMotion="user" transition={spring}>
    <div className="inline-flex items-center gap-4 rounded-full border border-[#dadce0] bg-white py-1 pr-1 pl-5"><motion.code className="w-32 tracking-wider" key={label} initial={{opacity:0}} animate={{opacity:1}}>{on ? "aurora-2048" : "•••••••••••"}</motion.code>
    <motion.button type="button" aria-pressed={on} aria-label={label}
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#ffffff",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] size-12 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.g key={String(on)} initial={{scaleY:0.12}} animate={{scaleY:1}} style={{transformOrigin:"center"}}>{on ? <Eye/> : <EyeOff/>}</motion.g>
      </svg>
      
    </motion.button></div>
  </MotionConfig>;
}
