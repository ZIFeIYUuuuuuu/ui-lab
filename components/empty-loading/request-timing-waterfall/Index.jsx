import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function RequestTimingWaterfall() {
  const [times, setTimes] = useState([18, 32, 84, 42]);
  const [active, select] = useState(0);
  const names = ["DNS", "TLS", "TTFB", "Download"];
  const total = times.reduce((a, b) => a + b, 0);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">请求耗时</h2>
      <div className="grid gap-1">
        {names.map((n, i) => (
          <button
            key={n}
            onMouseEnter={() => select(i)}
            onFocus={() => select(i)}
            onClick={() => select(i)}
            className="flex items-center gap-3 text-xs"
          >
            <span className="w-16 text-left">{n}</span>
            <span className="flex h-3 flex-1 rounded bg-[#f8f9fa]">
              <motion.span
                animate={{
                  width: (times[i] / total) * 100 + "%",
                  marginLeft:
                    (times.slice(0, i).reduce((a, b) => a + b, 0) / total) *
                      100 +
                    "%",
                }}
                className={
                  "rounded " + (active === i ? "bg-[#1a73e8]" : "bg-[#d3e3fd]")
                }
              />
            </span>
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <output className="text-sm">
          {names[active]} {times[active]} ms · 共 {total} ms
        </output>
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() =>
            setTimes(
              times.map(
                (_, i) => 10 + Math.floor(Math.random() * [30, 55, 125, 65][i]),
              ),
            )
          }
        >
          重测请求
        </button>
      </div>
    </motion.section>
  );
}
