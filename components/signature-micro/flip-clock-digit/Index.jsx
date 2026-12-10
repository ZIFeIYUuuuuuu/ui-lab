import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
const pill = "cursor-pointer rounded-full border border-[#dadce0] bg-white px-4 py-2 text-sm";

function Half({digit,upper,flip}){
  return <motion.span initial={flip?{rotateX:0}:false} animate={{rotateX:flip?-90:0}} transition={{duration:.36,ease:'easeIn'}}
    className={'absolute inset-x-0 h-1/2 overflow-hidden bg-white '+(upper?'top-0 origin-bottom border-b border-[#dadce0]':'bottom-0')}>
    <span className={'absolute inset-x-0 h-20 text-center text-6xl leading-20 tabular-nums '+(upper?'top-0':'bottom-0')}>{digit}</span></motion.span>
}
export default function Demo(){
  const [[old,n],set]=useState([8,8]),[auto,toggle]=useState(false);
  function step(d){set(([,v])=>[v,(v+d+100)%100])}
  useEffect(()=>{if(auto){const id=setInterval(()=>step(1),1000);return ()=>clearInterval(id)}},[auto]);
  return <div className="grid justify-items-center gap-4"><output aria-label={String(n)} className="flex gap-2">{String(n).padStart(2,'0').split('').map((digit,i)=>{
    const prior=String(old).padStart(2,'0')[i];return <span aria-hidden key={i} className="relative h-20 w-16 overflow-hidden rounded-xl border border-[#dadce0]" style={{perspective:350}}><Half digit={digit} upper/><Half digit={digit}/>{prior!==digit&&<Half key={n} digit={prior} upper flip/>}</span>
  })}</output><div className="flex gap-2"><button className={pill} onClick={()=>step(-1)}>−1</button><button className={pill} onClick={()=>step(1)}>+1</button><button className={pill} aria-pressed={auto} onClick={()=>toggle(!auto)}>{auto?'暂停':'自动计数'}</button></div></div>
}
