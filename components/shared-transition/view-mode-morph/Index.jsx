import React, { useState } from "react";
import { motion } from "motion/react";
import { List, Grid2X2 } from "lucide-react";

export default function ViewModeMorph() {
  const [grid, setGrid] = useState(false);
  return (
    <section className="w-full max-w-xs">
      <header className="mb-2 flex items-center justify-between">
        我的项目
        <div className="flex rounded-xl border border-[#dadce0] bg-white p-1">
          {[List, Grid2X2].map((Icon, i) => (
            <button
              key={i}
              aria-label={i ? "网格" : "列表"}
              aria-pressed={grid === !!i}
              onClick={() => setGrid(!!i)}
              className="rounded-lg p-1.5 aria-pressed:bg-[#e8f0fe] aria-pressed:text-[#1a73e8]"
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </header>
      <div className={"grid gap-1.5 " + (grid ? "grid-cols-2" : "grid-cols-1")}>
        {["设计笔记", "交互草图", "素材收藏", "项目归档"].map((name, i) => (
          <motion.div
            layout
            key={name}
            className={
              "flex items-center gap-3 rounded-lg border border-[#dadce0] bg-white px-3 text-sm " +
              (grid ? "h-16" : "h-8")
            }
          >
            <span className="text-[#1a73e8]">0{i + 1}</span>
            {name}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
