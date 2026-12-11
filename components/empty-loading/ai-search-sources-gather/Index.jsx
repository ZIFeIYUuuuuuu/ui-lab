import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";
const pill =
  "inline-flex items-center gap-2 rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49]";
export default function AISearchSourcesGather() {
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
      if (time >= 1800) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);
  const [open, setOpen] = useState(false);
  const sources = [
    "MDN · Streams API",
    "React · useEffect",
    "Chrome · Fetch streams",
    "WHATWG · Streams Standard",
  ];
  const count = Math.min(4, Math.floor(elapsed / 450));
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
        <strong>检索参考资料</strong>
        <button className={action} onClick={start}>
          开始检索
        </button>
      </div>
      <button
        aria-expanded={open}
        className={pill + " mt-3"}
        onClick={() => setOpen(!open)}
      >
        {sources.slice(0, count).map((s) => (
          <motion.span
            key={s}
            initial={{ scale: 0, x: 8 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ type: "spring" }}
            className="grid size-6 place-items-center rounded-full bg-white text-xs"
          >
            {s[0]}
          </motion.span>
        ))}
        已检索 {count} 篇资料 ⌄
      </button>
      {open && (
        <ul className="mt-2 text-sm">
          {sources.slice(0, count).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </motion.section>
  );
}
