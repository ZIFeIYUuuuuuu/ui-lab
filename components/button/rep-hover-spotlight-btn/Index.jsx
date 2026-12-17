import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [p, set] = useState(null);
  return (
    <button
      onPointerMove={(e) => {
        let r = e.currentTarget.getBoundingClientRect();
        set([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerLeave={() => set(null)}
      onFocus={() => set([96, 30])}
      onBlur={() => set(null)}
    >
      Hover me <ArrowUpRight />
      <motion.i
        initial={false}
        animate={{
          x: (p?.[0] ?? 96) - 49,
          y: (p?.[1] ?? 30) - 49,
          scale: p ? 1 : 0,
        }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 560, damping: 35 }
        }
      />
    </button>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-spotlight-btn">
        <Example />
      </main>
    </MotionConfig>
  );
}
