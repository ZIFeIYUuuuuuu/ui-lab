import React, { useState, useEffect } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { LockKeyhole } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const label = "ENCRYPT DATA",
    [text, set] = useState(label),
    [run, start] = useState(0);
  useEffect(() => {
    if (!run || reduce) return;
    let frame = 0;
    let timer = setInterval(() => {
      frame++;
      set(
        [...label]
          .map((c, i) =>
            i < frame / 2 ? c : "!#{}%/$<>?"[Math.floor(Math.random() * 10)],
          )
          .join(""),
      );
      if (frame >= 24) clearInterval(timer);
    }, 46);
    return () => clearInterval(timer);
  }, [run, reduce]);
  return (
    <button
      aria-label={label}
      onPointerEnter={() => start(run + 1)}
      onFocus={() => start(run + 1)}
      onClick={() => start(run + 1)}
    >
      <LockKeyhole size={17} />
      {text}
      {run > 0 && !reduce && (
        <motion.i
          key={run}
          initial={{ y: -42 }}
          animate={{ y: 44 }}
          transition={{ duration: 1.05 }}
        />
      )}
    </button>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-encrypt-btn">
        <Example />
      </main>
    </MotionConfig>
  );
}
