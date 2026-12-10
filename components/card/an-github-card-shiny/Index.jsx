import React, { useState } from "react";
import { motion } from "motion/react";
export default function Metric() {
  const [month, set] = useState(false);
  return (
    <button
      onClick={() => set(!month)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
      }}
      className="relative overflow-hidden group bg-slate-900 text-white w-72 rounded-2xl p-5 text-left shadow-lg"
    >
      <i
        className="absolute inset-y-0 w-24 skew-x-[-24deg] opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          left: "calc(var(--x,50%) - 48px)",
          background:
            "linear-gradient(90deg,transparent,#d5eaff38,transparent)",
        }}
      />
      <div className="flex justify-between text-xs text-slate-300">
        Build minutes<span>{month ? "本月" : "本周"} ↔</span>
      </div>
      <strong className="block mt-3 text-4xl">
        {month ? "6,204" : "1,482"}
      </strong>
      <div className="flex gap-1 h-8 mt-3 items-end">
        {(month ? [4, 3, 6, 5, 8, 6, 9] : [3, 5, 4, 6, 5, 8, 7]).map((v, i) => (
          <motion.i
            key={i}
            className="flex-1 rounded-sm bg-blue-300"
            animate={{ height: v * 3 }}
          />
        ))}
      </div>
    </button>
  );
}
