import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";

const labels = ["日", "周", "月", "年"];

export default function GlassSegmentedTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="磨砂浮动分段标签" className="flex min-w-0 rounded-full bg-[#f1f3f4] p-1">
        {labels.map((label, index) => {
          const active = selected === index;

          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={() => setSelected(index)}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] w-14", active && "text-[#041e49]")}>
            {active && <motion.span layoutId="indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute -z-10 rounded-full inset-0 bg-white shadow-sm" />}
            <span className="relative">{label}</span>
          </button>;
        })}
      </div>

    </div>
  </LayoutGroup></MotionConfig>;
}
