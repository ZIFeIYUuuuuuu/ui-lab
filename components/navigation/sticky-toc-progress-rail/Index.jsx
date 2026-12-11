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
    el.scrollTo({top: index * el.clientHeight, behavior:"smooth"});
  }
  const pages = <div ref={pane} tabIndex={0} className="h-full min-w-0 flex-1 overflow-y-auto" onScroll={e => {
    const el=e.currentTarget;
    setPosition(el.scrollTop / el.clientHeight);
  }}>{chapters.map(([label,title,body],n)=><section key={label} className="h-full px-5 py-4">
    <small className="text-[#1a73e8]">大气光学　/　0{n+1}</small>
    <h2 className="my-2 text-xl font-semibold">{title}</h2><p className="text-sm leading-6">{body}</p>
  </section>)}</div>;
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="flex h-full">{pages}<nav className="my-auto mr-4 border-l border-[#dadce0] pl-3"><button onClick={()=>setMini(!mini)}>{mini ? (current+1)+" / 3" : "收起 ‹"}</button>{!mini && chapters.map(([label],n)=><button key={label} className="relative block py-1" onClick={()=>jump(n)}>{current===n && <motion.i layoutId="rail" className="absolute -left-3.5 top-1 h-5 w-1 rounded bg-[#1a73e8]"/>}{label}</button>)}</nav></div></article>;
}
