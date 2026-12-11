import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function LiveSyncDiffCounter() {
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const id = setInterval(() => {
      const n = Math.min(12, Math.floor((Date.now() - start) / 120));
      setCount(n);
      if (n === 12) setRunning(false);
    }, 80);
    return () => clearInterval(id);
  }, [running]);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">增量同步</h2>
      <div className="flex gap-8">
        <div>
          <span className="text-3xl font-normal tracking-tight tabular-nums">
            +{count}
          </span>{" "}
          新增
        </div>
        <div>
          <span className="text-3xl font-normal tracking-tight tabular-nums">
            ~{Math.floor(count / 3)}
          </span>{" "}
          修改
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <output>
          {running ? (
            <span className="inline-block animate-spin">↻</span>
          ) : count ? (
            "✓ "
          ) : (
            ""
          )}
          {running ? " 同步中" : count ? "已是最新" : "等待拉取"}
        </output>
        <button
          disabled={running}
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() => {
            setCount(0);
            setRunning(true);
          }}
        >
          拉取更新
        </button>
      </div>
    </motion.section>
  );
}
