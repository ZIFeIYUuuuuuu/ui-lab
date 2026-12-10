import React from "react";
import { motion, useMotionValue, useMotionTemplate } from "motion/react";
import { Sparkles } from "lucide-react";

export default function Spotlight() {
  const x = useMotionValue(0), y = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(140px circle at ${x}px ${y}px,#e8f0fe,transparent)`;
  const face = useMotionTemplate`radial-gradient(170px circle at ${x}px ${y}px,#e8f0fe,transparent)`;
  return <motion.article onPointerMove={e => {
    const box = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX-box.left); y.set(e.clientY-box.top);
  }} initial="idle" whileHover="lit" className="relative isolate w-80 rounded-3xl border border-[#dee2e8] bg-white p-7 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
    <motion.div variants={{idle:{opacity:0},lit:{opacity:1}}} style={{background}} className="pointer-events-none absolute -inset-1 -z-20 rounded-3xl blur-sm"/>
    <div className="absolute inset-0 -z-10 rounded-3xl bg-white"/>
    <motion.div variants={{idle:{opacity:0},lit:{opacity:1}}} style={{background:face}} className="absolute inset-0 -z-10 rounded-3xl"/>
    <Sparkles className="mb-5 text-[#0b57d0]"/><h2 className="text-xl font-semibold">灵感速记</h2><p className="mt-1 text-sm text-[#5f6368]">把一闪而过的想法留在这里。</p>
  </motion.article>;
}
