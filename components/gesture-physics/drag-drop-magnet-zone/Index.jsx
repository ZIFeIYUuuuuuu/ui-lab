import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { File,Folder } from "lucide-react";

export default function DragDropMagnetZone() {
  const target=useRef();
  const [near,setNear]=useState(false),[done,setDone]=useState(false);
  function inside(point){const r=target.current.getBoundingClientRect();return point.x>=r.left-12 && point.x<=r.right+12 && point.y>=r.top-12 && point.y<=r.bottom+12;}
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <header className="flex justify-between items-center">文件移交<button onClick={()=>setDone(!done)}>{done?"重置":"移入"}</button></header>
    <div className="mt-4 flex items-center justify-between gap-3">
      <div>{!done&&<motion.div drag dragSnapToOrigin dragMomentum={false} onDrag={(_,i)=>setNear(inside(i.point))} onDragEnd={(_,i)=>{setDone(inside(i.point));setNear(false);}} className="relative z-10 flex touch-none cursor-grab items-center gap-1 rounded-full bg-[#e8f0fe] px-3 py-2"><File size={16}/>设计稿.fig</motion.div>}</div>
      <motion.div ref={target} animate={{scale:near?1.05:1,borderColor:near?"#1a73e8":"#dadce0"}} className="grid h-20 w-32 place-content-center justify-items-center rounded-xl border-2 border-dashed bg-[#f8f9fa] text-sm"><Folder color="#1a73e8"/>{done?"已移入":"投放到此处"}</motion.div>
    </div>
  </section>;
}
