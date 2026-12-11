import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function LiveLatencySparkline() {
  const [points, setPoints] = useState(() =>
    Array.from({ length: 32 }, (_, i) =>
      Math.round(24 + 4 * Math.sin(i)),
    ).concat(24),
  );
  const [paused, setPaused] = useState(false);
  function append(value) {
    setPoints((old) => [...old.slice(1), value]);
  }
  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () => append(18 + Math.floor(Math.random() * 15)),
      900,
    );
    return () => clearInterval(id);
  }, [paused]);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">实时心跳延迟</h2>
      <div className="text-3xl font-normal tracking-tight tabular-nums">
        {points.at(-1)} <small>ms</small>
      </div>
      <svg viewBox="0 0 320 60" aria-label="最近 33 次采样">
        <path d="M0 48H320 M0 20H320" stroke="#dadce0" />
        <polyline
          fill="none"
          stroke="#1a73e8"
          strokeWidth="2.5"
          points={points
            .map((v, i) => [i * 10, 58 - v * 0.55].join(","))
            .join(" ")}
        />
      </svg>
      <div className="flex items-center justify-between gap-2">
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() => setPaused(!paused)}
        >
          {paused ? "继续" : "暂停"}
        </button>
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() => append(92)}
        >
          模拟峰值
        </button>
      </div>
    </motion.section>
  );
}
