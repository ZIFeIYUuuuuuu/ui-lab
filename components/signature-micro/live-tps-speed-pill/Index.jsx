import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function LiveTPSSpeedPill() {
  const [mode, setMode] = useState(1);
  const [bars, setBars] = useState([60, 72, 64, 70, 62, 74, 65, 68]);
  const bases = [100, 68, 32];
  useEffect(() => {
    const id = setInterval(
      () =>
        setBars((old) => [
          ...old.slice(1),
          [100, 68, 32][mode] + Math.floor(Math.random() * 15) - 7,
        ]),
      650,
    );
    return () => clearInterval(id);
  }, [mode]);
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid w-full max-w-96 gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <h2 className="text-sm font-medium">AI 生成速度</h2>
      <div className="flex items-center justify-between gap-2 rounded-full bg-[#e8f0fe] px-5 py-3">
        <span className="text-3xl font-normal tracking-tight tabular-nums">
          {bars.at(-1)} <small className="text-sm">tok/s</small>
        </span>
        <div className="flex h-8 items-end gap-1">
          {bars.map((v, i) => (
            <motion.i
              key={i}
              animate={{ height: v * 0.3 }}
              className="w-1.5 rounded-full bg-[#1a73e8]"
            />
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        {["极速", "均衡", "深度"].map((n, i) => (
          <button
            className="rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49] cursor-pointer disabled:opacity-50 aria-pressed:bg-[#1a73e8] aria-pressed:text-white"
            aria-pressed={mode === i}
            key={n}
            onClick={() => {
              setMode(i);
              setBars((old) => [...old.slice(1), bases[i]]);
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </motion.section>
  );
}
