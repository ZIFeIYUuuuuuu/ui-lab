import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";

const labels = ["全部", "待办", "已完成"];

export default function BadgeCountTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="徽章计数胶囊标签" className="flex min-w-0 gap-1">
        {labels.map((label, index) => {
          const active = selected === index;

          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={() => setSelected(index)}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] flex items-center gap-2", active && "text-[#041e49]")}>
            {active && <motion.span layoutId="indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute -z-10 rounded-full inset-0 bg-[#d3e3fd]" />}
            <span className="relative">{label}</span>
            <span className={cn("relative rounded-full px-2 text-xs leading-5", active ? "bg-[#1a73e8] text-white" : "bg-[#f1f3f4]")}>{[12, 4, 8][index]}</span>
          </button>;
        })}
      </div>

    </div>
  </LayoutGroup></MotionConfig>;
}
