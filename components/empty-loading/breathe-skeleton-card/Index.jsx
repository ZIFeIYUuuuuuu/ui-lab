import React, { useState } from "react";
import { motion } from "motion/react";

export default function BreatheSkeletonCard() {
  const [ready,setReady]=useState(false);
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <div className="relative h-16 w-64">
      <motion.div animate={{opacity:ready?1:0}} aria-hidden={!ready}><strong>项目周报</strong><p>本周的设计与开发进展</p></motion.div>
      <motion.div aria-hidden animate={{opacity:ready?0:1}} className="absolute inset-0 bg-white">
        <motion.div animate={{opacity:ready?1:[.45,1,.45]}} transition={{duration:1.6,repeat:Infinity}} className="space-y-3">
          <div className="h-4 w-32 rounded bg-[#d3e3fd]"/><div className="h-3 w-52 rounded bg-[#e8f0fe]"/>
        </motion.div>
      </motion.div>
    </div><button onClick={()=>setReady(!ready)}>{ready?'重新加载':'显示内容'}</button>
  </section>;
}
