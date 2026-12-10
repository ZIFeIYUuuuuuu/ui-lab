import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail } from "lucide-react";

export default function BounceCountBadge() {
  const [count,setCount]=useState(1);
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <div className="relative mx-auto mb-5 w-fit"><Mail size={40} strokeWidth={1.3}/><AnimatePresence>{count>0&&<motion.span key={count} initial={{scale:.5}} animate={{scale:1}} exit={{scale:0}} transition={{type:'spring',stiffness:520,damping:16}} className="absolute -right-3 -top-2 rounded-full bg-[#1a73e8] px-1.5 text-xs leading-5 text-white">{count}</motion.span>}</AnimatePresence></div>
    <div className="flex gap-3"><button onClick={()=>setCount(count+1)}>+1 新消息</button><button onClick={()=>setCount(0)}>清零</button></div>
  </section>;
}
