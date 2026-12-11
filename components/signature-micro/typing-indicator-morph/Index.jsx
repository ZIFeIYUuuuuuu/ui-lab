import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function TypingIndicatorMorph() {
  const [sent,setSent] = useState(false);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <span className="text-xs text-[#5f6368]">林夏 · 对话</span>
    <motion.div layout className="w-fit rounded-2xl rounded-bl-sm bg-[#e8f0fe] px-4 py-3" aria-live="polite">{sent?"看到了，新的排版读起来更清楚。":<span className="flex items-center gap-1">对方正在输入{[0,1,2].map(i=><motion.i key={i} animate={{opacity:[.25,1,.25]}} transition={{repeat:Infinity,duration:1.2,delay:i*.15}} className="size-1 rounded-full bg-[#1a73e8]"/>)}</span>}</motion.div>
    <button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>setSent(!sent)}>{sent?"重播":"消息到达"}</button>
  </section>;
}
