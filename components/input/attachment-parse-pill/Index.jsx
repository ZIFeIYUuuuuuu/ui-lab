import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { FileText } from "lucide-react";
const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";
const pill =
  "inline-flex items-center gap-2 rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49]";
export default function AttachmentParsePill() {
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
  const [attached, setAttached] = useState(false);
  const percent = Math.min(100, Math.floor(elapsed / 18));
  return (
    <motion.section
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[450px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <div className={row}>
        <strong>文档附件</strong>
        <button
          className={action}
          onClick={() => {
            setAttached(true);
            start();
          }}
        >
          附加文档
        </button>
      </div>
      {attached && (
        <div className={pill + " mt-4"}>
          <FileText size={18} /> 项目简报.txt{" "}
          <svg width="22" height="22" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" fill="none" stroke="#dadce0" />
            <circle
              cx="12"
              cy="12"
              r="9"
              pathLength="100"
              fill="none"
              stroke="#1a73e8"
              strokeWidth="2"
              strokeDasharray={percent + " 100"}
              transform="rotate(-90 12 12)"
            />
          </svg>
          {percent === 100 ? "已就绪" : percent + "%"}
          <button
            aria-label="移除附件"
            onClick={() => {
              stop();
              setAttached(false);
            }}
          >
            ×
          </button>
        </div>
      )}
    </motion.section>
  );
}
