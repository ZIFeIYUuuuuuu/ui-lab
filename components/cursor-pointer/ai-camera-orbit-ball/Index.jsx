import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";
const row = "flex items-center gap-2";

function Preview() {
  const [selected, setSelected] = useState(0),
    [hover, setHover] = useState(null);
  const mode = hover ?? selected;
  return (
    <section className={panel}>
      <h2>运镜预览</h2>
      <div
        className="grid h-28 place-items-center"
        style={{ perspective: 350 }}
      >
        <motion.div
          key={mode}
          className="relative grid h-16 w-28 place-items-center rounded-lg border border-[#1a73e8] bg-[#e8f0fe]"
          animate={{
            scale: mode === 0 ? [0.8, 1.2] : mode === 1 ? [1.2, 0.8] : 1,
            rotateY: mode === 3 ? [0, 360] : mode === 2 ? [25, -45] : 0,
          }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
        >
          <svg viewBox="0 0 60 60" width="54" fill="none" stroke="#1a73e8">
            <circle cx="30" cy="30" r="24" />
            <ellipse cx="30" cy="30" rx="11" ry="24" />
            <ellipse cx="30" cy="30" rx="24" ry="8" />
          </svg>
        </motion.div>
      </div>
      <div className={row}>
        {["推近", "拉远", "左摇", "环绕"].map((label, i) => (
          <button
            key={label}
            className={pill}
            aria-pressed={i === selected}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setSelected(i)}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function AICameraOrbitBall() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
