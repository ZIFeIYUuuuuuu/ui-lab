import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] overflow-clip rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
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
  const [reverse, swap] = useState(false);
  return (
    <section className={panel}>
      <h2>关键帧序列</h2>
      <div className="relative mt-4 flex items-center justify-between">
        <div className="absolute inset-x-12 h-0.5 overflow-hidden bg-[#d3e3fd]">
          <motion.div
            className="h-full w-1/3 bg-[#1a73e8]"
            animate={{ x: ["-100%", "300%"] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </div>
        {(reverse ? [4, 0] : [0, 4]).map((frame, i) => (
          <motion.figure
            layout
            transition={spring}
            key={frame}
              style={{ width: "34%" }}
            className="relative w-[34%] rounded-xl border border-[#dadce0] bg-white p-1.5"
          >
            <Landscape frame={frame} />
            <figcaption className="mt-1 text-xs">
              {i ? "尾帧" : "首帧"} · {frame ? "山脊" : "晨光"}
            </figcaption>
          </motion.figure>
        ))}
        <button
          aria-label="互换首尾帧"
          className={pill + " absolute left-1/2 -translate-x-1/2"}
          onClick={() => swap(!reverse)}
        >
          ⇄
        </button>
      </div>
    </section>
  );
}

export default function AIVideoKeyframeBridge() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
