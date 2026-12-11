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
  return <article style={{height:"min(218px,85dvh)",maxWidth:500}} className="relative h-[min(218px,85dvh)] w-full max-w-[500px] overflow-hidden rounded-2xl border border-[#dadce0] bg-white text-sm text-[#202124]"><div className="h-full pb-10">{pages}<button className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#e8f0fe] px-4 py-2" onClick={()=>jump((current+1)%3)}><svg width="18" height="18" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="#dadce0"/><motion.circle cx="10" cy="10" r="8" fill="none" stroke="#1a73e8" strokeWidth="2" animate={{pathLength:position/2}}/></svg>{position>=1.99?"已读完":"约剩 "+Math.ceil(3-position*1.5)+" 分钟"}　{current===2?"重读":"跳读"} →</button></div></article>;
}
