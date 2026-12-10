import React, { useId, useState } from "react";
import { motion } from "motion/react";

const spring = { type: "spring", stiffness: 460, damping: 32 };
const options = ["1","2","3","4","5"];

export default function PillRatingRadio() {
  const [selected, setSelected] = useState(2);
  const group = useId();
  return <div className="grid justify-items-center gap-4">
    
    <div role="radiogroup" aria-label="胶囊单选评分条" className="flex rounded-full border border-[#dadce0] bg-white p-1">
      {options.map((label, index) => {
        
        return <label key={label} className="relative cursor-pointer">
          <input type="radio" name={group} aria-label={label} checked={selected === index} onChange={() => setSelected(index)} className="peer sr-only" />
          {selected === index && <motion.span layoutId={group} transition={spring} className="absolute inset-0 rounded-full bg-[#d3e3fd]" />}
          <span className={'relative flex h-10 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition-colors peer-focus-visible:outline-2 ' + (selected === index ? 'text-[#041e49]' : 'text-[#5f6368]')}>
            {label}
          </span>
        </label>;
      })}
    </div>
    <output className="text-sm text-[#5f6368]">{['很不满意','不太满意','一般','满意','非常满意'][selected]}</output>
  </div>;
}
