import React, { useId, useState } from "react";
import { motion } from "motion/react";
import { AlignLeft, AlignCenter, AlignRight } from "lucide-react";

const spring = { type: "spring", stiffness: 460, damping: 32 };
const options = ["左对齐","居中","右对齐"];
const icons = [AlignLeft, AlignCenter, AlignRight];

export default function MagneticAlignToggle() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <div className="grid justify-items-center gap-4">
    <div aria-hidden="true" className="grid w-48 gap-2 rounded-xl border border-[#dadce0] bg-white p-4" style={{justifyItems: ['start','center','end'][selected]}}>
      {[88,128,64].map(width => <motion.span layout transition={spring} key={width} style={{width}} className="h-1 rounded-full bg-[#5f6368]" />)}
    </div>
    <div role="radiogroup" aria-label="磁吸对齐双态开关" className="flex rounded-full border border-[#dadce0] bg-white p-1">
      {options.map((label, index) => {
        const Icon = icons[index];
        return <label key={label} className="relative cursor-pointer">
          <input type="radio" name={group} aria-label={label} checked={selected === index} onChange={() => setSelected(index)} className="peer sr-only" />
          {selected === index && <motion.span layoutId={group} transition={spring} className="absolute inset-0 rounded-full bg-[#d3e3fd]" />}
          <span className={'relative flex h-10 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition-colors peer-focus-visible:outline-2 ' + (selected === index ? 'text-[#041e49]' : 'text-[#5f6368]')}>
            <Icon size={17}/>
          </span>
        </label>;
      })}
    </div>
    
  </div>;
}
