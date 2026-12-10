import React, { useState } from "react";
import { motion } from "motion/react";

export default function OnlinePulseAvatar() {
  const [states,setStates]=useState([0,1,2]);
  const labels=["在线","忙碌","离开"];
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <div className="flex gap-5">{['林','乔','言'].map((name,i)=><button key={name} aria-label={name+'，'+labels[states[i]]} onClick={()=>setStates(states.map((s,j)=>j===i?(s+1)%3:s))}>
      <span className="relative grid size-12 place-items-center rounded-full bg-[#d3e3fd] text-xl">{name}<motion.i className="absolute bottom-0 right-0 h-3 border-2 border-white" animate={{width:states[i]===1?18:12,borderRadius:10,backgroundColor:['#1a73e8','#202124','#80868b'][states[i]]}}/>{states[i]===0&&<motion.i className="absolute bottom-0 right-0 size-3 rounded-full border border-[#1a73e8]" animate={{scale:[1,1.7],opacity:[1,0]}} transition={{repeat:Infinity,duration:1.4}}/>}</span><small>{labels[states[i]]}</small>
    </button>)}</div>
  </section>;
}
