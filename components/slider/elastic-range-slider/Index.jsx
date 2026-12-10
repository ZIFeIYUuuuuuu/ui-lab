import React,{useState} from "react";
import {motion,useSpring,useTransform} from "motion/react";
import {VolumeX,Volume1,Volume2} from "lucide-react";

export default function ElasticSlider(){
  const [value,setValue]=useState(48), stretch=useSpring(0,{stiffness:440,damping:19});
  const scaleX=useTransform(stretch,x=>1+Math.abs(x)),scaleY=useTransform(stretch,x=>1-Math.abs(x)*1.5);
  const originX=useTransform(stretch,x=>x<0?1:0);
  const Icon=value===0?VolumeX:value<50?Volume1:Volume2;
  function move(e){
    const box=e.currentTarget.getBoundingClientRect(),raw=(e.clientX-box.left)/box.width;
    const clamped=Math.max(0,Math.min(1,raw));setValue(Math.round(clamped*100));
    stretch.set(Math.tanh((raw-clamped)*3)*.11);
  }
  return <div className="flex items-center gap-6 rounded-full border border-[#dadce0] bg-white px-6 py-3 text-[#041e49] shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
    <Icon size={22}/><div role="slider" tabIndex={0} aria-label="音量" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e);}} onLostPointerCapture={()=>stretch.set(0)}
      onKeyDown={e=>{const next={ArrowRight:value+1,ArrowLeft:value-1,Home:0,End:100}[e.key];if(next!=null){e.preventDefault();setValue(Math.max(0,Math.min(100,next)));}}}
      className="flex h-10 w-44 touch-none cursor-ew-resize items-center"><motion.div style={{scaleX,scaleY,originX}} className="h-1.5 w-full overflow-hidden rounded-full bg-[#f0f4f9]"><div style={{width:value+"%"}} className="h-full rounded-full bg-[#0b57d0]"/></motion.div></div>
    <output className="w-7 text-right text-sm font-semibold tabular-nums">{value}</output>
  </div>;
}
