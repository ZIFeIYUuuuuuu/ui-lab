import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function LivePresenceViewerPill() {
  const [joined,setJoined] = useState(false);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <div className="flex items-center justify-center gap-4"><div className="flex pl-2"><AnimatePresence>{(joined?["林","陈","周","许"]:["林","陈","周"]).map((n,i)=><motion.span key={n} initial={{opacity:0,x:12,scale:.7}} animate={{opacity:1,x:0,scale:1}} exit={{opacity:0,x:12,scale:.7}} transition={{type:"spring"}} style={{background:["#d3e3fd","#e8f0fe","#f1f3f4","#1a73e8"][i],color:i===3?"white":"#041e49"}} className="-ml-2 grid size-9 place-items-center rounded-full border-2 border-white">{n}</motion.span>)}</AnimatePresence></div><motion.span key={String(joined)} initial={{opacity:.4}} animate={{opacity:1}}>{joined?4:3} 人正在查看</motion.span></div>
    <button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>setJoined(!joined)}>{joined?"模拟离开":"模拟加入"}</button>
  </section>;
}
