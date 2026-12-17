import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [run, replay] = useState(0);
  return (
    <>
      <div key={run}>
        {"Good things come in waves.".split(" ").map((v, i) => (
          <motion.span
            key={v}
            initial={reduce ? false : { y: 55, rotate: 9, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            transition={{
              type: "spring",
              delay: i * 0.095,
              stiffness: 240,
              damping: 12,
            }}
          >
            {v}{" "}
          </motion.span>
        ))}
      </div>
      <button
        aria-label="Replay"
        onClick={() => {
          replay(run + 1);
        }}
      >
        <RotateCcw size={18} /> Replay
      </button>
    </>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-split-stagger">
        <Example />
      </main>
    </MotionConfig>
  );
}
