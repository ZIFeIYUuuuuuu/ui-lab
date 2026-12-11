import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const terms=["扩散模型","注意力机制"];
const notes=["模型反复估计噪声，每一步都让随机噪点更接近可辨认的图像。","模型为不同词语分配权重，让画面生成过程更关注与当前位置有关的描述。"];
export default function Article(){
  const [open,setOpen]=useState(-1);
  React.useEffect(()=>{const close=e=>{if(e.key==="Escape")setOpen(-1)};window.addEventListener("keydown",close);return ()=>window.removeEventListener("keydown",close)},[]);
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="p-5"><small className="text-[#1a73e8]">生成式 AI　/　阅读札记</small><h2 className="my-2 text-xl font-semibold">一句话如何变成一幅画？</h2>{terms.map((t,n)=><motion.div layout key={t} className="text-sm leading-6">{n===0?"图像从随机噪声中逐步成形。":"文字影响每一步的细节选择。"}<button aria-expanded={open===n} className="rounded bg-[#e8f0fe] px-1 text-[#041e49]" onClick={()=>setOpen(open===n?-1:n)}>[{n+1}]</button><AnimatePresence>{open===n&&<motion.div initial={{height:0}} animate={{height:"auto"}} exit={{height:0}} className="overflow-hidden"><p className="my-1 rounded bg-[#e8f0fe] px-2">{notes[n]}</p></motion.div>}</AnimatePresence></motion.div>)}</div></article>;
}
