import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig } from "motion/react";
import { Files, Clock, Star } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };
const items = [
  ["全部文件", Files],
  ["最近使用", Clock],
  ["已收藏", Star],
];

export default function UnderlineSpringTabs() {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(null);
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <section className="max-w-full text-center">
      <div role="group" aria-label="物理下划线跟随标签" className="inline-flex items-center gap-1 border border-blue-100 rounded-2xl bg-white p-2 shadow-sm">
        {items.map(([label, Icon], index) => <motion.button layout type="button" key={label}
          aria-label={label} aria-pressed={active === index} onClick={() => setActive(index)}
          onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)} className="relative flex h-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium text-slate-600 focus-visible:outline-2 focus-visible:outline-[#1a73e8] aria-pressed:text-[#0b57d0]">
          {hover === index && <motion.span layoutId="hover" className="absolute inset-0 rounded-full bg-[#e8f0fe]" />}
          {active === index && <motion.span layoutId="selection" className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-[#1a73e8]" />}
          <Icon size={18} className="relative" />
          <span className="relative ml-1.5">{label}</span>
        </motion.button>)}
      </div>
    </section>
  </LayoutGroup></MotionConfig>;
}
