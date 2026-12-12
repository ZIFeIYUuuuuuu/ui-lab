import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";

export default function AIThinkingStageStream() {
  const [begin, setBegin] = useState(() => performance.now());
  const [elapsed, setElapsed] = useState(0);
  const running = begin !== null;
  function start() {
    setElapsed(0);
    setBegin(performance.now());
  }
  function stop() {
    setBegin(null);
  }
  useEffect(() => {
    if (begin === null) return;
    const timer = setInterval(() => {
      const time = performance.now() - begin;
      setElapsed(time);
      if (time >= 2100) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);
  const [open, setOpen] = useState(true);
  return (
    <motion.section
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      className="w-full max-w-[450px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <div className={row}>
        <strong>思考步骤演示</strong>
        <span>{(elapsed / 1000).toFixed(1)}s</span>
      </div>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "收起" : "展开"}详情
      </button>
      {open &&
        ["拆解问题", "检索上下文", "验证边界"].map((name, i) => (
          <motion.div
            key={name}
            className="flex gap-3 py-1"
            animate={{ opacity: elapsed >= i * 700 ? 1 : 0.45 }}
          >
            <span className="text-[#1a73e8]">
              {elapsed >= (i + 1) * 700 ? "✓" : elapsed >= i * 700 ? "◉" : "○"}
            </span>
            {name}
          </motion.div>
        ))}
      <button className={action} onClick={start}>
        重新播放
      </button>
    </motion.section>
  );
}
