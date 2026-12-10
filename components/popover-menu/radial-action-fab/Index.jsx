import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Pencil, Image, Mic, File } from "lucide-react";

const spring = { type: "spring", stiffness: 400, damping: 29 };

const actions = [[Pencil,"笔记",-89,-32],[Image,"图片",-40,-89],[Mic,"录音",40,-89],[File,"文档",89,-32]];
export default function RadialAction() {
  const [open, toggle] = useState(false);
  const [choice, choose] = useState("");
  return <div className="relative mt-16 grid size-14 place-items-center">
    <AnimatePresence>{open && actions.map(([Icon,name,x,y], i) => <motion.button key={name} aria-label={name} title={name} initial={{scale:0}} animate={{x,y,scale:1}} exit={{x:0,y:0,scale:0}} transition={{...spring,delay:i*.025}} className="absolute grid size-11 place-items-center rounded-full bg-white text-[#041e49] shadow-[0_4px_14px_rgba(15,23,42,0.06)]" onClick={() => { choose(name); toggle(false); }}><Icon size={20}/></motion.button>)}</AnimatePresence>
    <motion.button aria-label="展开操作" aria-expanded={open} animate={{rotate:open ? 45 : 0}} transition={spring} className="relative grid size-14 place-items-center rounded-full bg-[#d3e3fd] text-[#041e49] hover:bg-[#c2d7fa] shadow-[0_4px_14px_rgba(15,23,42,0.06)]" onClick={() => toggle(!open)}><Plus/></motion.button>
    <span role="status" className="absolute top-16 whitespace-nowrap text-xs text-[#041e49]">{!open && choice && "已选择"+choice}</span>
  </div>;
}
