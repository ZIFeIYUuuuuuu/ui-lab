import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUp, Square } from "lucide-react";
const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";

export default function SendStopMorphButton() {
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
      if (time >= 2400) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[450px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <div className={row}>
        <span>解释一下流式输出</span>
        <button
          aria-label={running ? "停止生成" : "发送"}
          onClick={running ? stop : start}
          className="relative grid size-12 place-items-center rounded-full bg-[#1a73e8] text-white"
        >
          {running && (
            <span className="absolute -inset-1 animate-spin rounded-full border-2 border-transparent border-t-[#1a73e8]" />
          )}
          <motion.span
            key={String(running)}
            initial={{ scale: 0.4, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
          >
            {running ? <Square size={17} fill="currentColor" /> : <ArrowUp />}
          </motion.span>
        </button>
      </div>
      {elapsed > 0 && (
        <p className="mt-4 text-sm">
          {"流式输出会逐段呈现内容，你可以边读边决定是否继续。".slice(
            0,
            Math.ceil(elapsed / 75),
          )}
        </p>
      )}
    </motion.section>
  );
}
