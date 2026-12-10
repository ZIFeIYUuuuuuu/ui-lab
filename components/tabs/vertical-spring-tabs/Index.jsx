import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";

const labels = ["概览", "动态", "文件"];

export default function VerticalSpringTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="垂直侧边弹簧标签" className="flex min-w-0 flex-col border-r border-[#dadce0] pr-4">
        {labels.map((label, index) => {
          const active = selected === index;

          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={() => setSelected(index)}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] w-24 text-left", active && "text-[#041e49]")}>
            {active && <motion.span layoutId="indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute -z-10 rounded-full left-0 inset-y-2 w-[3px] bg-[#1a73e8]" />}
            <span className="relative">{label}</span>
          </button>;
        })}
      </div>
      <motion.p key={selected} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-44 pl-6 text-sm text-[#5f6368]">{["本周已完成 8 项任务", "今天有 3 条新动态", "项目中共有 12 份文件"][selected]}</motion.p>
    </div>
  </LayoutGroup></MotionConfig>;
}
