import React, { useState } from "react";
import { motion } from "motion/react";

export default function FanOutAvatarStack() {
  const [active,setActive]=useState(-1);
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <div className="flex px-7 py-5" onMouseLeave={()=>setActive(-1)}>{['林夏','陈安','许言','周乔','方宁'].map((name,i)=><button key={name} className="relative -ml-2" style={{padding:0,zIndex:active===i?10:i}} aria-label={name} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onBlur={()=>setActive(-1)}>
      <motion.span className="grid size-12 place-items-center rounded-full border-[3px] border-white" style={{background:['#e8f0fe','#d3e3fd','#f1f3f4','#c2d7fa','#e8f0fe'][i]}} animate={{x:active<0?0:Math.sign(i-active)*12,y:active===i?-4:0}} transition={{type:'spring',stiffness:340,damping:22}}>{name[0]}</motion.span>
      {active===i&&<motion.small initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#202124] px-3 py-1 text-white">{name}</motion.small>}
    </button>)}</div>
  </section>;
}
