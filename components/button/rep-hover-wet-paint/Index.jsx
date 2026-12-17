import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [wet, set] = useState(false);
  return (
    <button
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
    >
      <svg width="0" height="0">
        <filter id="paint">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feColorMatrix
            in="blur"
            values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"
          />
        </filter>
      </svg>
      <div>
        {wet &&
          !reduce &&
          [0, 1, 2, 3, 4].map((i) => (
            <motion.i
              key={i}
              style={{ left: 8 + i * 19 + "%" }}
              animate={{
                y: [0, 15 + (i % 3) * 6, 24, 84],
                scaleY: [1, 2.4, 1.1, 1],
                opacity: [1, 1, 1, 0],
              }}
              transition={{
                duration: 1.55,
                delay: [0.2, 0, 0.5, 0.28, 0.09][i],
                repeat: Infinity,
                times: [0, 0.56, 0.76, 1],
              }}
            />
          ))}
      </div>
      Wet Paint Button
    </button>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-wet-paint">
        <Example />
      </main>
    </MotionConfig>
  );
}
