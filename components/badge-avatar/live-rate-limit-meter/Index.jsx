import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function LiveRateLimitMeter() {
  const [left, setLeft] = useState(8);
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (left) return;
    const start = Date.now();
    const id = setInterval(() => {
      const elapsed = Date.now() - start;
      if (elapsed >= 3000) {
        setLeft(10);
        setTicks(0);
      } else setTicks(elapsed);
    }, 100);
    return () => clearInterval(id);
  }, [left]);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">接口请求配额</h2>
      <div className="flex items-center justify-between gap-2">
        <span className="text-3xl font-normal tracking-tight tabular-nums">
          {left} / 10
        </span>
        <small>
          {left ? "剩余请求" : Math.ceil((3000 - ticks) / 1000) + " 秒后恢复"}
        </small>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#e8f0fe]">
        <motion.div
          animate={{ width: (left ? left * 10 : ticks / 30) + "%" }}
          className="h-full bg-[#1a73e8]"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          disabled={!left}
          onClick={() => setLeft((v) => Math.max(0, v - 1))}
        >
          发起请求
        </button>
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() => {
            setLeft(10);
            setTicks(0);
          }}
        >
          重置
        </button>
      </div>
    </motion.section>
  );
}
