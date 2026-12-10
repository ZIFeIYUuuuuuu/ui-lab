import React, { useState } from "react";
import { motion } from "motion/react";
import { Orbit as Icon } from "lucide-react";

function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return [(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1];
}

export default function FrostedProfileCard() {
  const [p,set] = useState([0,0]);
  const [following,follow] = useState(false);
  return <div className="relative grid h-48 w-72 place-items-center overflow-hidden rounded-3xl bg-blue-50"><span className="absolute -right-5 -top-7 size-36 rounded-full bg-blue-300"/><span className="absolute -bottom-9 left-3 size-28 rotate-45 bg-blue-200"/>
    <article onPointerMove={e=>set(point(e))} onPointerLeave={()=>set([0,0])} style={{backgroundImage:`linear-gradient(115deg,transparent ${35+p[0]*24}%,#ffffff94 ${48+p[0]*24}%,transparent ${61+p[0]*24}%)`}} className="relative w-56 rounded-2xl border border-white bg-white/45 p-5 shadow-md backdrop-blur-md"><Icon className="text-blue-600"/><h2 className="my-2 font-semibold text-slate-800">林澈 · 视觉设计师</h2><motion.button whileTap={{scale:0.95}} aria-pressed={following} onClick={()=>follow(!following)} className="rounded-full bg-[#1a73e8] px-4 py-1 text-sm text-white">{following?"已关注":"+ 关注"}</motion.button></article></div>;
}
