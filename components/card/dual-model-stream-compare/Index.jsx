import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";

export default function DualModelStreamCompare() {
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
      if (time >= 2400) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);
  const [choice, setChoice] = useState(null);
  return (
    <motion.section
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[450px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <div className={row}>
        <strong>如何整理会议纪要？</strong>
        <button
          className={action}
          onClick={() => {
            setChoice(null);
            start();
          }}
        >
          重新对比
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {["Flash", "Pro"].map((name, i) => (
          <article
            key={name}
            className={
              "rounded-xl border p-3 " +
              (choice === i
                ? "border-[#1a73e8] bg-[#e8f0fe]"
                : "border-[#dadce0]")
            }
          >
            <strong>{name}</strong>
            <p className="my-2 min-h-10 text-sm">
              {[
                "按议题分组，列出结论和负责人。",
                "先提炼会议目标，再将决议、负责人和截止日期整理成表。",
              ][i].slice(0, Math.ceil(elapsed / (i ? 75 : 45)))}
            </p>
            <button
              aria-pressed={choice === i}
              className="text-sm text-[#1a73e8]"
              onClick={() => setChoice(i)}
            >
              {choice === i ? "✓ 已采纳" : "采纳此回答"}
            </button>
          </article>
        ))}
      </div>
    </motion.section>
  );
}
