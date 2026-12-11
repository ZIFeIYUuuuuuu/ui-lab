import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function TextSelectionAnnotate() {
  const [open,setOpen] = useState(false);
  const [highlight,setHighlight] = useState(false);
  const [note,setNote] = useState(false);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <div onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);e.currentTarget.querySelector("button").focus();}}} className="relative pt-12">
      一次好的<button className={"mx-1 cursor-pointer rounded px-1 underline decoration-[#1a73e8] underline-offset-4 "+(highlight?"bg-[#d3e3fd]":"")} aria-expanded={open} onClick={()=>setOpen(!open)}>设计评审</button>，从倾听开始。
      <AnimatePresence>{open && <motion.div initial={{y:6,opacity:0}} animate={{y:0,opacity:1}} exit={{opacity:0}} transition={{type:"spring"}} className="absolute top-0 left-10 flex gap-1 rounded-xl border border-[#dadce0] bg-white p-1"><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>{setHighlight(!highlight);setOpen(false)}}>{highlight?"取消高亮":"高亮"}</button><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>{setNote(true);setOpen(false)}}>批注</button></motion.div>}</AnimatePresence>
    </div>{note && <p className="border-l-2 border-[#1a73e8] pl-3">已添加批注 · 设计评审</p>}
  </section>;
}
