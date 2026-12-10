import React, { useState } from "react";
import { motion } from "motion/react";
const panel = "rounded-2xl border border-[#dadce0] bg-white px-6 py-5";

export default function Demo(){
  const [active,setActive]=useState(0), [hover,setHover]=useState(null), [focus,setFocus]=useState(null);
  return <nav className={panel+" flex gap-8"}>{['概览','作品','关于'].map((label,i)=><a key={label} href={'#section-'+i} aria-current={active===i?'page':undefined}
    onClick={()=>setActive(i)} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)} onFocus={()=>setFocus(i)} onBlur={()=>setFocus(null)}
    className="relative py-2" style={{color:active===i?'#1a73e8':undefined}}>{label}
    <motion.span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1a73e8]" animate={{scaleX:hover===i||focus===i?1:0}} transition={{type:'spring',stiffness:310,damping:24}}/></a>)}</nav>
}
