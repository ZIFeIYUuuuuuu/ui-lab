import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, LoaderCircle, Terminal } from "lucide-react";
const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";
const pill =
  "inline-flex items-center gap-2 rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49]";
export default function AIToolCallLivePill() {
  const [begin, setBegin] = useState(() => null);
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
      if (time >= 1450) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);
  const [open, setOpen] = useState(false);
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
        <button
          className={pill}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {running ? (
            <LoaderCircle className="animate-spin" size={16} />
          ) : elapsed ? (
            <Check size={16} />
          ) : (
            <Terminal size={16} />
          )}
          读取页面标题 · {running ? "执行中" : elapsed ? "已完成" : "待运行"}
        </button>
        <button className={action} onClick={start}>
          运行工具
        </button>
      </div>
      {open && (
        <p className="mt-4 border-t border-[#dadce0] pt-3 text-sm">
          入参 document.title · {(elapsed / 1000).toFixed(1)}s<br />
          {elapsed && !running ? document.title : "当前页面"}
        </p>
      )}
    </motion.section>
  );
}
