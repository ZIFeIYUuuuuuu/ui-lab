import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function LiveBuildStepStepper() {
  const [run, restart] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const ms = Date.now() - start;
      setElapsed(Math.min(4000, ms));
      if (ms >= 4000) clearInterval(id);
    }, 100);
    return () => clearInterval(id);
  }, [run]);
  const step = Math.floor(elapsed / 1000);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">构建部署</h2>
      <div className="flex">
        {["拉取", "构建", "测试", "上线"].map((n, i) => (
          <div
            className="relative grid flex-1 justify-items-center gap-1 text-sm"
            key={n}
          >
            {i < 3 && (
              <span className="absolute left-1/2 top-4 h-px w-full bg-[#dadce0]" />
            )}
            <span className="relative grid size-8 place-items-center rounded-full bg-[#e8f0fe] text-[#1a73e8]">
              {i < step ? (
                "✓"
              ) : i === step ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                i + 1
              )}
            </span>
            {n}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <output>
          {step === 4 ? "已完成" : "进行中"} · {(elapsed / 1000).toFixed(1)} s
        </output>
        <button
          className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50"
          onClick={() => {
            setElapsed(0);
            restart((v) => v + 1);
          }}
        >
          重新运行
        </button>
      </div>
    </motion.section>
  );
}
