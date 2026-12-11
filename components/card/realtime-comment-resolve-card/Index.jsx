import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function RealtimeCommentResolveCard() {
  const [phase,setPhase] = useState("open");
  const timer = useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <motion.div layout className="overflow-hidden"><AnimatePresence mode="wait" initial={false}>{phase==="done"?<motion.div key="done" initial={{opacity:0}} animate={{opacity:1}} className="flex items-center justify-between"><span>已解决</span><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>setPhase("open")}>撤销</button></motion.div>:<motion.div key="comment" exit={{height:0,opacity:0,x:-12}}><div className="flex items-center justify-between"><span>林夏</span><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" disabled={phase==="checked"} onClick={()=>{setPhase("checked");timer.current=setTimeout(()=>setPhase("done"),550)}}>{phase==="checked"?<span className="text-[#1a73e8]">✓ 已解决</span>:"标记已解决"}</button></div><p className="mt-3">这里的标题可以再短一些。</p></motion.div>}</AnimatePresence></motion.div>
  </section>;
}
