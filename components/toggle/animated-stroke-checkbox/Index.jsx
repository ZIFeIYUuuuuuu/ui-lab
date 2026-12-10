import React, { useState } from "react";
import { motion } from "motion/react";

const options = ["确认文案","校对版式","导出文件"];

export default function AnimatedStrokeCheckbox() {
  const [selected, setSelected] = useState([0]);
  return <div className="grid gap-3">
    <div className="grid gap-1 rounded-2xl border border-[#dadce0] bg-white p-2">
      {options.map((label, index) => {
        const active = selected.includes(index);
        return <button type="button" key={label} role="checkbox" aria-checked={active}
          onClick={() => setSelected(previous => previous.includes(index) ? previous.filter(item => item !== index) : [...previous, index])}
          className={'flex items-center gap-3 rounded-lg px-5 py-2 text-sm ' + (active ? 'text-[#5f6368] line-through' : '')}>
          <motion.svg viewBox="0 0 24 24" width="22" height="22" animate={{scale: active ? [0.9,1.12,1] : 1}} className={'rounded-md border ' + (active ? 'border-[#1a73e8] bg-[#1a73e8]' : 'border-[#dadce0]')}><motion.path d="m5 12 4 4 10-10" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" animate={{pathLength: active ? 1 : 0}} /></motion.svg>
          {label}
        </button>;
      })}
    </div>
    
  </div>;
}
