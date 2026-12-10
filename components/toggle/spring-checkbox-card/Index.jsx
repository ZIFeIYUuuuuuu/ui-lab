import React, { useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

const spring = { type: "spring", stiffness: 460, damping: 32 };
const options = ["自动保存","离线访问","桌面提醒"];

export default function SpringCheckboxCard() {
  const [selected, setSelected] = useState([0]);
  return <div className="grid gap-3">
    <div className="flex gap-2">
      {options.map((label, index) => {
        const active = selected.includes(index);
        return <button type="button" key={label} role="checkbox" aria-checked={active}
          onClick={() => setSelected(previous => previous.includes(index) ? previous.filter(item => item !== index) : [...previous, index])}
          className={'relative rounded-xl border px-4 py-5 text-sm transition-colors ' + (active ? 'border-[#d3e3fd] bg-[#e8f0fe] text-[#041e49]' : 'border-[#dadce0] bg-white')}>
          {active && <motion.span initial={{scale: 0}} animate={{scale: 1}} transition={spring} className="absolute right-1 top-1 text-[#1a73e8]"><Check size={13}/></motion.span>}
          {label}
        </button>;
      })}
    </div>
    <output className="text-center text-sm text-[#5f6368]">已选 {selected.length} 项</output>
  </div>;
}
