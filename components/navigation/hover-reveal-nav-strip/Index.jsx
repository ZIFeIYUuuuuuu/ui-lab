import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

function Control() {
  const [current, setCurrent] = useState(0);
  const [hover, setHover] = useState(null);
  return (
    <nav
      aria-label="快捷导航"
      className="flex items-center rounded-full border border-[#dadce0] bg-white p-1.5 text-sm text-[#202124]"
    >
      {["概览", "项目", "动态", "设置"].map((name, i) => (
        <button
          key={name}
          aria-current={current === i ? "page" : undefined}
          onClick={() => setCurrent(i)}
          onPointerEnter={() => setHover(i)}
          onPointerLeave={() => setHover(null)}
          onFocus={() => setHover(i)}
          onBlur={() => setHover(null)}
          className="relative flex items-center gap-1 rounded-full px-3 py-2 aria-[current]:text-[#1a73e8]"
        >
          {(hover ?? current) === i && (
            <motion.span
              layoutId="highlight"
              className="absolute inset-0 rounded-full bg-[#e8f0fe]"
            />
          )}
          <span className="relative">{name}</span>
          <motion.span
            animate={{
              opacity: hover === i ? 0.55 : 0,
              x: hover === i ? 0 : -3,
            }}
          >
            →
          </motion.span>
        </button>
      ))}
    </nav>
  );
}
export default function HoverRevealNavStrip() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
