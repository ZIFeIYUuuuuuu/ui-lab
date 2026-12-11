import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const chapters = [
  ["引子","为什么天空是蓝色的？","太阳光看似洁白，其实包含许多不同波长的光。当阳光穿过大气，空气分子会改变一部分光的传播方向。"],
  ["原理","光在空气中转弯","波长越短，瑞利散射越强。从远离太阳的方向望去，进入眼睛的光里，蓝光所占的比例更大。"],
  ["应用","日落时的另一种颜色","太阳接近地平线时，光穿过更长的大气路径。更多短波光在途中散开，直射光因此偏向橙红。"]
];
export default function Reader() {
  const pane = useRef(null);
  const [position, setPosition] = useState(0);
  const [mini, setMini] = useState(false);
  const current = Math.min(2, Math.floor(position));
  function jump(index) {
    const el = pane.current;
    el.scrollTo({top: index * el.firstElementChild.offsetHeight, behavior:"smooth"});
  }
  const pages = <div ref={pane} tabIndex={0} className="h-full min-w-0 flex-1 overflow-y-auto" onScroll={e => {
    const el=e.currentTarget;
    setPosition(el.scrollTop >= el.scrollHeight-el.clientHeight-1 ? 3 : el.scrollTop / el.firstElementChild.offsetHeight);
  }}>{chapters.map(([label,title,body],n)=><section key={label} style={{height:"150%"}} className="px-5 py-4">
    <small className="text-[#1a73e8]">大气光学　/　0{n+1}</small>
    <h2 className="my-2 text-xl font-semibold">{title}</h2><p className="text-sm leading-6">{body}</p>
  </section>)}</div>;
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="flex h-full flex-col"><nav className="flex gap-2 px-5 pt-3">{chapters.map(([label],n)=><button key={label} onClick={()=>jump(n)} className="flex-1 text-left" style={{color:current===n?"#1a73e8":undefined}}>{label}<span className="mt-1 block h-1 overflow-hidden rounded bg-[#dadce0]"><motion.i className="block h-full origin-left bg-[#1a73e8]" animate={{scaleX:Math.min(1,Math.max(0,n===2?(position-2)*3:position-n))}}/></span></button>)}</nav>{pages}</div></article>;
}
