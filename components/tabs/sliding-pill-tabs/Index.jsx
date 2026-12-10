import React, { useState } from "react";
import { motion, LayoutGroup, MotionConfig } from "motion/react";
import { Zap, Sparkles, Layers, Brain } from "lucide-react";

const spring = { type: "spring", stiffness: 440, damping: 31 };
const items = [
  ["极速", Zap],
  ["思考", Sparkles],
  ["深度", Layers],
  ["推理", Brain],
];

export default function SlidingPillTabs() {
  const [active, setActive] = useState(0);
  return <MotionConfig transition={spring} reducedMotion="user"><LayoutGroup id={React.useId()}>
    <section className="max-w-full text-center">
      <div role="group" aria-label="共享弹簧滑动胶囊标签" className="inline-flex items-center gap-1 border border-blue-100 rounded-2xl bg-white p-2 shadow-sm">
        {items.map(([label, Icon], index) => <motion.button layout type="button" key={label}
          aria-label={label} aria-pressed={active === index} onClick={() => setActive(index)}
           className="relative flex h-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium text-slate-600 focus-visible:outline-2 focus-visible:outline-[#1a73e8] aria-pressed:text-[#0b57d0]">
          {active === index && <motion.span layoutId="selection" className="absolute inset-0 rounded-full bg-[#d3e3fd]" />}
          <Icon size={18} className="relative" />
          <span className="relative ml-1.5">{label}</span>
        </motion.button>)}
      </div>
      <p className="mt-4 text-sm text-slate-600">{["快速回答日常问题","多花一点时间梳理想法","深入分析复杂主题","逐步推导问题答案"][active]}</p>
    </section>
  </LayoutGroup></MotionConfig>;
}
