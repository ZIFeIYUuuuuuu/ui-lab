import React, { useState } from "react";
import { motion } from "motion/react";

function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return [(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1];
}

export default function SpecularEdgePill() {
  const [angle,set] = useState(40);
  const [active,select] = useState(0);
  return <div onPointerMove={e=>{const [x,y]=point(e);set(Math.atan2(y,x)*180/Math.PI+90)}} className="rounded-full p-[2px] shadow-xl" style={{background:`conic-gradient(from ${angle}deg,#effaff,#465876 14%,#263145 48%,#a6c4eb 61%,#293951 85%,#effaff)`}}><div className="flex gap-1 rounded-full bg-gradient-to-b from-slate-700 to-slate-950 p-2">{["柔光","聚焦","漫射"].map((label,i)=><motion.button key={label} whileTap={{scale:.95}} aria-pressed={active===i} onClick={()=>select(i)} className={"rounded-full px-5 py-2 text-sm "+(active===i?"bg-blue-100 text-slate-900":"text-blue-100")}>{label}</motion.button>)}</div></div>;
}
