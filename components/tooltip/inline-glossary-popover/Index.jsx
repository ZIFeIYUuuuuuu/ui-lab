import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const terms=["扩散模型","注意力机制"];
const notes=["模型反复估计噪声，每一步都让随机噪点更接近可辨认的图像。","模型为不同词语分配权重，让画面生成过程更关注与当前位置有关的描述。"];
export default function Article(){
  const [open,setOpen]=useState(-1);
  React.useEffect(()=>{const close=e=>{if(e.key==="Escape")setOpen(-1)};window.addEventListener("keydown",close);return ()=>window.removeEventListener("keydown",close)},[]);
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="p-5"><small className="text-[#1a73e8]">生成式 AI　/　阅读札记</small><h2 className="my-2 text-xl font-semibold">一句话如何变成一幅画？</h2><div onMouseLeave={()=>setOpen(-1)}>生成图像时，{terms.map((t,n)=><React.Fragment key={t}><button onFocus={()=>setOpen(n)} onMouseEnter={()=>setOpen(n)} onClick={()=>setOpen(n)} className="border-b border-dashed border-[#1a73e8]">{t}</button>{n===0?"逐步还原细节，":"帮助画面对齐文字。"}</React.Fragment>)}<AnimatePresence>{open>=0 && <motion.aside key={open} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mt-2 rounded-xl border border-[#dadce0] bg-white p-3 text-sm"><b className="text-[#1a73e8]">{open?"词 → 权重 → 区域":"噪点 → 轮廓 → 图像"}</b><p>{notes[open]}</p></motion.aside>}</AnimatePresence></div></div></article>;
}
