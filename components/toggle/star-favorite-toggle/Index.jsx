import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const spring = { type: "spring", stiffness: 390, damping: 20 };

export default function StarFavoriteToggle() {
  const [on, setOn] = useState(false);
  const label = on ? "已收藏" : "收藏";
  return <MotionConfig reducedMotion="user" transition={spring}>
    
    <motion.button type="button" aria-pressed={on} aria-label="收藏夹星标切换键"
      onClick={() => setOn(value => !value)} whileTap={{scale:0.95}}
      animate={{backgroundColor:on?"#d3e3fd":"#ffffff",color:on?"#041e49":"#202124"}}
      className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dadce0] min-w-32 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:outline-[#1a73e8]">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d="m12 2 3 6.4 7 .9-5.1 5 .9 7-5.8-3.2L6.2 21l1-6.7-5.1-5L9 8.4Z" animate={{ rotate: on ? 72 : 0, scale: on ? [1, 1.24, 1] : 1, fill: on ? "#1a73e8" : "transparent" }} style={{transformOrigin:"center"}} />
      </svg>
      <span>{label}</span>
    </motion.button>
  </MotionConfig>;
}
