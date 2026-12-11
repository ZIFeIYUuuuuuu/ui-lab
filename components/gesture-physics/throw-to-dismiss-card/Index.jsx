import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Bell } from "lucide-react";

export default function ThrowToDismissCard() {
  const x=useMotionValue(0);
  const [gone,setGone]=useState(false);
  async function dismiss(direction,speed=500){await animate(x,direction*400,{type:"spring",velocity:direction*speed,damping:32,stiffness:260});setGone(true);}
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <div className="h-20 overflow-hidden rounded-xl bg-[#f8f9fa]">{!gone&&<motion.div drag="x" dragMomentum={false} style={{x,touchAction:"pan-y"}} onDragEnd={(_,i)=>{if(Math.abs(i.offset.x)>65||Math.abs(i.velocity.x)>450)dismiss(Math.sign(i.offset.x||i.velocity.x),Math.abs(i.velocity.x));else animate(x,0,{type:"spring"});}} className="flex h-full items-center gap-3 rounded-xl border border-[#dadce0] bg-white px-4"><Bell color="#1a73e8"/><span>文件同步完成<small className="block text-gray-600">左右轻甩以关闭</small></span></motion.div>}{gone&&<p className="p-5 text-center text-sm">通知已关闭</p>}</div>
    <div className="mt-3 flex justify-end gap-2"><button disabled={gone} onClick={()=>dismiss(1)}>关闭</button><button disabled={!gone} onClick={()=>{x.set(0);setGone(false);}}>重新弹出</button></div>
  </section>;
}
