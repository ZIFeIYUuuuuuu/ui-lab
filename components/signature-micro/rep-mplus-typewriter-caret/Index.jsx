import React, { useState, useEffect } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [run, replay] = useState(0);
  const phrase = "Hello, motion. Let’s play!",
    [n, set] = useState(0);
  useEffect(() => {
    if (reduce) {
      set(phrase.length);
      return;
    }
    if (n === phrase.length) return;
    let id = setTimeout(
      () => set(n + 1),
      /[.,]/.test(phrase[n - 1]) ? 420 : 45 + Math.random() * 85,
    );
    return () => clearTimeout(id);
  }, [n, run, reduce]);
  return (
    <>
      <div>
        {phrase.slice(0, n)}
        <motion.i key={run} initial={{ scaleY: 0.2 }} animate={{ scaleY: 1 }} />
      </div>
      <button
        aria-label="Replay"
        onClick={() => {
          set(0);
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
      <main className="r-typewriter-caret">
        <Example />
      </main>
    </MotionConfig>
  );
}
