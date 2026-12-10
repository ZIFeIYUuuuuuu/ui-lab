import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail as Icon } from "lucide-react";

export default function EnvelopeUnfoldCard() {
  const [open,set] = useState(false);
  return <button aria-label="通知信封" aria-expanded={open} onClick={()=>set(!open)} className="relative mt-10 h-28 w-56 rounded-xl bg-blue-200 shadow-lg" style={{perspective:600}}>
    <motion.span animate={{rotateX:open?170:0}} style={{transformOrigin:"top",clipPath:"polygon(0 0,100% 0,50% 100%)",zIndex:open?0:3}} className="absolute inset-x-0 top-0 h-16 bg-blue-400"/>
    <motion.span animate={{y:open?-49:4}} transition={{type:"spring",stiffness:190,damping:21}} className="absolute inset-x-3 top-1 flex h-24 items-start gap-2 rounded-lg bg-white p-4 text-sm font-medium text-slate-700"><Icon size={18}/>你有一条新消息</motion.span>
    <span style={{clipPath:"polygon(0 0,50% 42%,100% 0,100% 100%,0 100%)"}} className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-100 to-blue-300"/></button>;
}
