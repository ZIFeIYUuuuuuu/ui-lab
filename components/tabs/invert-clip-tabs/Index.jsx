import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";

const labels = ["概览", "活动", "归档"];

export default function InvertClipTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="双色反相滑动标签" className="flex min-w-0 rounded-full border border-[#dadce0] bg-white p-1">
        {labels.map((label, index) => {
          const active = selected === index;

          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={() => setSelected(index)}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] w-20", active && "text-white")}>
            {active && <motion.span layoutId="indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute -z-10 rounded-full inset-0 bg-[#1a73e8]" />}
            <span className="relative">{label}</span>
          </button>;
        })}
      </div>

    </div>
  </LayoutGroup></MotionConfig>;
}
