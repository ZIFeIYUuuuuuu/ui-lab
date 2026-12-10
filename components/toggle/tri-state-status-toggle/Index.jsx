import React, { useId, useState } from "react";
import { motion } from "motion/react";
import { PowerOff, Wand2, Power } from "lucide-react";

const spring = { type: "spring", stiffness: 460, damping: 32 };
const options = ["关闭","自动","开启"];
const icons = [PowerOff, Wand2, Power];

export default function TriStateStatusToggle() {
  const [selected, setSelected] = useState(1);
  const group = useId();
  return <div className="grid justify-items-center gap-4">
    
    <div role="radiogroup" aria-label="三态模式切换胶囊" className="flex rounded-full border border-[#dadce0] bg-white p-1">
      {options.map((label, index) => {
        const Icon = icons[index];
        return <label key={label} className="relative cursor-pointer">
          <input type="radio" name={group} aria-label={label} checked={selected === index} onChange={() => setSelected(index)} className="peer sr-only" />
          {selected === index && <motion.span layoutId={group} transition={spring} className="absolute inset-0 rounded-full bg-[#d3e3fd]" />}
          <span className={'relative flex h-10 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition-colors peer-focus-visible:outline-2 ' + (selected === index ? 'text-[#041e49]' : 'text-[#5f6368]')}>
            <Icon size={17}/>{label}
          </span>
        </label>;
      })}
    </div>
    
  </div>;
}
