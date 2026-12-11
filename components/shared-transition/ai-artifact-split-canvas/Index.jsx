import React, { useState } from "react";
import { motion, MotionConfig, AnimatePresence } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";

const spring = { type: "spring", stiffness: 320, damping: 32 };
function Landscape({ frame = 0 }) {
  return (
    <svg
      viewBox="0 0 120 74"
      aria-hidden="true"
      className="block w-full rounded-lg bg-[#e8f0fe]"
    >
      <circle cx={25 + frame * 13} cy="18" r="8" fill="white" />
      <path d={`M0 62 L${30 + frame * 6} 22 L95 74 H0Z`} fill="#a8c7fa" />
      <path d={`M0 74 Q${70 - frame * 9} 18 120 44 V74Z`} fill="#1a73e8" />
    </svg>
  );
}

function Preview() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-[480px] items-center justify-center gap-2">
      <motion.section
        layout
        transition={spring}
        className={panel}
        style={{ width: open ? "48%" : "76%" }}
      >
        <small className="text-[#1a73e8]">✦　助手</small>
        <h2 className="my-3">山谷晨光分镜已整理。</h2>
        <button
          className={pill}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "收起画布" : "打开预览画布"}
        </button>
      </motion.section>
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ width: 0, opacity: 0, x: 16 }}
            animate={{ width: "48%", opacity: 1, x: 0 }}
            exit={{ width: 0, opacity: 0, x: 16 }}
            transition={spring}
            className="overflow-hidden rounded-2xl border border-[#dadce0] bg-white"
          >
            <div className="p-3">
              <header className="mb-2 flex items-center justify-between">
                <small>Artifact · 分镜</small>
                <button aria-label="关闭画布" onClick={() => setOpen(false)}>
                  ×
                </button>
              </header>
              <Landscape />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AIArtifactSplitCanvas() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
