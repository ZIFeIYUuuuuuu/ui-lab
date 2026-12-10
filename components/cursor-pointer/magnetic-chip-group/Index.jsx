import React, { useState } from "react";
import { motion, useSpring, useTransform } from "motion/react";
const pill = "cursor-pointer rounded-full border border-[#dadce0] bg-white px-4 py-2 text-sm";

function Chip({label}) {
  const [selected, select] = useState(false);
  const x = useSpring(0), y = useSpring(0);
  function move(event) {
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX-box.left-box.width/2)*0.2);
    y.set((event.clientY-box.top-box.height/2)*0.24);
  }
  return <span className="p-1" onPointerMove={move} onPointerLeave={() => {x.set(0); y.set(0)}}>
    <motion.button style={{x,y,background:selected?'#e8f0fe':'white',color:selected?'#041e49':'#202124'}} className={pill} aria-pressed={selected} onClick={()=>select(!selected)}>
      <motion.span className="inline-block" style={{x:useTransform(x,v=>v*.45),y:useTransform(y,v=>v*.45)}}>{label}</motion.span>
    </motion.button></span>
}
export default function Demo(){return <div className="flex flex-wrap justify-center">{['设计','摄影','建筑','音乐'].map(label=><Chip key={label} label={label}/>)}</div>}
