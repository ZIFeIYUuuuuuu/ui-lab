import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function SegmentedQuotaBar() {
  const [cache, setCache] = useState(12);
  const [active, select] = useState(0);
  const names = ["文档", "图片", "视频", "缓存"];
  const sizes = [16, 24, 40, cache];
  const colors = ["#1a73e8", "#85b5fa", "#aecbfa", "#d3e3fd"];
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">存储空间</h2>
      <div className="text-3xl font-normal tracking-tight tabular-nums">
        {80 + cache} <small>/ 100 GB</small>
      </div>
      <div className="flex h-6 gap-px overflow-hidden rounded-lg bg-[#f8f9fa]">
        {sizes.map(
          (v, i) =>
            v > 0 && (
              <button
                key={i}
                aria-label={names[i]}
                onClick={() => select(i)}
                onFocus={() => select(i)}
                onMouseEnter={() => select(i)}
                style={{
                  width: v + "%",
                  background: colors[i],
                  opacity: i === active ? 1 : 0.68,
                }}
              />
            ),
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        {names.map((n, i) => (
          <button
            key={n}
            className={active === i ? "font-bold text-blue-700" : ""}
            onMouseEnter={() => select(i)}
            onClick={() => select(i)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <output>
          {names[active]} · {sizes[active]} GB
        </output>
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          disabled={!cache}
          onClick={() => {
            setCache(0);
            select(3);
          }}
        >
          释放缓存
        </button>
      </div>
    </motion.section>
  );
}
