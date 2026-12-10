import React, { useState } from "react";
import { motion } from "motion/react";
import { Layers3 as Icon } from "lucide-react";

function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return [(event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1];
}

export default function ParallaxDepthCard() {
  const [p, set] = useState([0,0]);
  const layer = n => ({x:p[0]*n,y:p[1]*n});
  return <motion.article transition={{type:"spring",stiffness:220,damping:24}} onPointerMove={e=>set(point(e))} onPointerLeave={()=>set([0,0])} animate={{rotateY:p[0]*7,rotateX:-p[1]*7}} style={{height:176,transformPerspective:700}} className="relative isolate h-44 w-72 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
    <motion.div animate={layer(4)} className="absolute -inset-4" style={{backgroundImage:"radial-gradient(#b9cfea 1px,transparent 1px)",backgroundSize:"14px 14px"}}/>
    <motion.div animate={layer(10)} className="absolute right-7 top-7 grid size-20 place-items-center rounded-3xl bg-blue-100 text-blue-600 shadow-lg"><Icon size={42}/></motion.div>
    <motion.h2 animate={layer(16)} className="absolute bottom-5 left-6 text-xl font-semibold text-slate-800">空间图层</motion.h2>
  </motion.article>;
}
