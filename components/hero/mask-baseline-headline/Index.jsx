import React, { useState } from "react";
import { motion } from "motion/react";
const pill =
  "rounded-full border border-[#dadce0] bg-white px-3 py-1.5 text-sm aria-pressed:bg-[#e8f0fe]";

export default function MaskBaselineHeadline() {
  const [run, replay] = useState(0);
  return (
    <main className="w-full max-w-lg px-5">
      <h1
        key={run}
        className="text-[clamp(48px,8vw,72px)] leading-[1.07] tracking-[-.07em] font-normal"
      >
        {["Room for", "new ideas."].map((line, i) => (
          <span key={line} className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                type: "spring",
                stiffness: 145,
                damping: 21,
                delay: i * 0.13,
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>
      <button className={pill + " mt-4"} onClick={() => replay(run + 1)}>
        ↻　重播揭幕
      </button>
    </main>
  );
}
