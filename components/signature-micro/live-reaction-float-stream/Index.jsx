import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ThumbsUp, Lightbulb, Hand } from "lucide-react";

export default function LiveReactionFloatStream() {
  const [events,setEvents] = useState([]);
  const [count,setCount] = useState(0);
  const icons = [ThumbsUp,Lightbulb,Hand];
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <div className="relative h-28 overflow-hidden"><span className="text-xs text-[#5f6368]">实时互动 · {count}</span>{events.map(({id,index})=>{const Icon=icons[index];return <motion.span key={id} initial={{y:0,opacity:1}} animate={{x:[0,12,-5,8],y:-82,opacity:[1,1,0]}} transition={{duration:1.25}} onAnimationComplete={()=>setEvents(list=>list.filter(e=>e.id!==id))} className="absolute bottom-0 text-[#1a73e8]" style={{left:(15+index*32)+"%"}}><Icon size={22}/></motion.span>})}</div>
    <div className="flex justify-between">{["赞","灵感","拍手"].map((label,index)=>{const Icon=icons[index];return <button key={label} className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>{setCount(c=>c+1);setEvents(list=>[...list,{index,id:crypto.randomUUID()}])}}><Icon className="mr-1 inline" size={16}/>{label}</button>})}</div>
  </section>;
}
