import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";
import { House, Search, Bookmark, Settings } from "lucide-react";
const labels = ["首页", "搜索", "收藏", "设置"];

export default function IconDotTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="底部蓝点图标标签" className="flex min-w-0 gap-3 rounded-full border border-[#dadce0] bg-white px-3 py-1">
        {labels.map((label, index) => {
          const active = selected === index;
          const Icon = [House, Search, Bookmark, Settings][index];
          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={() => setSelected(index)}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] grid h-14 w-14 place-items-center", active && "text-[#1a73e8]")}>
            {active && <motion.span layoutId="indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="pointer-events-none absolute -z-10 rounded-full bottom-1.5 h-1 w-1 bg-[#1a73e8]" />}
            <motion.span key={String(active)} initial={active ? { y: 3 } : false} animate={{ y: 0 }}><Icon size={20} strokeWidth={1.7} /></motion.span>
          </button>;
        })}
      </div>

    </div>
  </LayoutGroup></MotionConfig>;
}
