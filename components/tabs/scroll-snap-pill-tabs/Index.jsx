import React, { useId, useState } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";

const labels = ["精选", "设计", "科技", "摄影", "建筑", "旅行", "音乐"];

export default function ScrollSnapPillTabs() {
  const [selected, setSelected] = useState(0);
  const group = useId();
  return <MotionConfig reducedMotion="user"><LayoutGroup id={group}>
    <div className="flex max-w-full min-w-0 items-center">
      <div role="group" aria-label="滚动吸附胶囊标签条" className="flex min-w-0 w-72 overflow-x-auto snap-x snap-mandatory gap-2 [scrollbar-width:none] before:shrink-0 before:w-[6.5rem] after:shrink-0 after:w-[6.5rem]">
        {labels.map((label, index) => {
          const active = selected === index;

          return <button key={label} type="button" aria-label={label} aria-pressed={active}
            onClick={event => {
              setSelected(index);
              event.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }}
            className={cn("relative isolate cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] snap-center shrink-0 border border-[#dadce0] bg-white", active && "bg-[#1a73e8] border-[#1a73e8] text-white")}>

            <span className="relative">{label}</span>
          </button>;
        })}
      </div>

    </div>
  </LayoutGroup></MotionConfig>;
}
