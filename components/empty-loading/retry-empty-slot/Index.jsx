import React, { useState } from "react";
import { motion } from "motion/react";
import { Inbox } from "lucide-react";

export default function RetryEmptySlot() {
  const [state,setState]=useState(0);
  React.useEffect(()=>{if(state===1){const timer=setTimeout(()=>setState(2),600);return ()=>clearTimeout(timer)}},[state]);
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 text-center text-sm text-[#202124] [&_button]:cursor-pointer [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-2">
    <motion.div animate={{rotate:state===1?360:0,y:state===0?[0,-2,0]:0}} transition={{duration:state===1?.6:1.6,repeat:state===0?Infinity:0}} className="mx-auto w-fit text-[#1a73e8]"><Inbox size={30}/></motion.div>
    <p className="my-3">{['暂无记录','正在加载','已恢复 3 条记录'][state]}</p><button disabled={state===1} style={{background:'#1a73e8',color:'white'}} onClick={()=>setState(state===2?0:1)}>{state===2?'复位':'重新加载'}</button>
  </section>;
}
