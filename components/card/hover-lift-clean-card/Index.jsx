import React, { useState } from "react";
import { motion } from "motion/react";
import { Layers, Compass, ArrowRight } from "lucide-react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
export default function HoverLiftCleanCard() {
  const [value, setValue] = useState(null);
  return (
    <div className="flex gap-3">
      {[
        [Layers, "工作空间", "整理项目与文件"],
        [Compass, "探索", "浏览设计案例"],
      ].map(([Icon, title, desc], i) => (
        <motion.button
          key={title}
          aria-pressed={value === i}
          onClick={() => setValue(i)}
          whileHover={{ y: -4 }}
          className={
            surface +
            " group w-44 p-5 hover:border-[#acbdd3] aria-pressed:bg-[#e8f0fe]"
          }
        >
          <Icon color="#1a73e8" />
          <h2 className="mt-6 text-lg">{title}</h2>
          <small>{desc}</small>
          <ArrowRight
            size={15}
            className="ml-auto mt-2 transition-transform group-hover:translate-x-1"
          />
        </motion.button>
      ))}
    </div>
  );
}
