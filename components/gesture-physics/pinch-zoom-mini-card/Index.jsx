import React, { useState, useRef, useEffect } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Maximize2 } from "lucide-react";

export default function PinchZoomMiniCard() {
  const [zoom,setZoom]=useState(false);
  const x=useMotionValue(0),y=useMotionValue(0);
  function resize(value){setZoom(value);if(!value){animate(x,0);animate(y,0);}}
  return <section className="w-full max-w-[360px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124] select-none [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-sm [&_button]:text-[#041e49]">
    <header className="flex items-center gap-2"><Maximize2 size={17}/> 平面蓝图 <span className="ml-auto text-sm">{zoom?"1.8×":"1.0×"}</span><button aria-label="缩小" onClick={()=>resize(false)}>−</button><button aria-label="放大" onClick={()=>resize(true)}>+</button></header>
    <div onDoubleClick={()=>resize(!zoom)} className="mt-3 h-28 overflow-hidden rounded-xl bg-[#e8f0fe]">
      <motion.svg viewBox="0 0 300 112" preserveAspectRatio="none" drag={zoom} dragConstraints={{left:-90,right:90,top:-40,bottom:40}} dragElastic={0} dragMomentum={false} style={{x,y,touchAction:"none"}} animate={{scale:zoom?1.8:1}} transition={{type:"spring",damping:23}} className="h-full w-full"><defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#d3e3fd"/></pattern></defs><rect width="300" height="112" fill="url(#grid)"/><g fill="white" stroke="#1a73e8" strokeWidth="2"><path d="M43 20H250V88H43ZM130 20V53H250M130 69V88"/><circle cx="83" cy="54" r="18"/><rect x="162" y="29" width="56" height="13"/></g></motion.svg>
    </div>
  </section>;
}
