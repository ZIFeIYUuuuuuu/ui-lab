import React, { useState, useEffect, useRef } from "react";
import { MousePointer2 } from "lucide-react";

export default function MultiplayerLiveCursors() {
  const [paused,setPaused] = useState(false);
  const [hello,setHello] = useState(false);
  const phase = useRef(0);
  const [position,setPosition] = useState(0);
  useEffect(() => {
    if (!hello) return;
    const timer = setTimeout(() => setHello(false),2200);
    return () => clearTimeout(timer);
  },[hello]);
  useEffect(() => {
    if (paused) return;
    let previous, frame;
    function tick(time) {
      if (previous) phase.current += (time-previous)/1800;
      previous=time;
      setPosition(Math.sin(phase.current));
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },[paused]);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <div className="relative h-28 rounded-xl border border-[#dadce0]" style={{backgroundImage:'radial-gradient(#dadce0 1px, transparent 1px)',backgroundSize:'14px 14px'}}>
      {["林夏","陈一"].map((name,i)=><div key={name} className="absolute" style={{left:(i?62:20)+position*(i?-9:10)+"%",top:(i?62:24)+position*10+"%",color:i?"#425b86":"#1a73e8"}}>
        <MousePointer2 size={18} fill="currentColor"/><span className="ml-3 rounded-md px-2 py-1 text-xs text-white" style={{background:i?"#425b86":"#1a73e8"}}>{name}</span>
        {!i && hello && <span className="absolute bottom-full left-3 whitespace-nowrap rounded-full bg-[#e8f0fe] px-2">你好呀！</span>}
      </div>)}
    </div><div className="flex gap-2"><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>setPaused(!paused)}>{paused?"继续移动":"暂停移动"}</button><button className="cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-[#041e49] hover:bg-[#d3e3fd]" onClick={()=>setHello(true)}>打招呼</button></div>
  </section>;
}
