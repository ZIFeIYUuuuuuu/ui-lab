import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [selected, select] = useState(0),
    [hover, set] = useState(null);
  return (
    <nav onPointerLeave={() => set(null)} onBlur={() => set(null)}>
      {["Home", "Pricing", "Features", "Docs", "Blog"].map((t, i) => (
        <button
          key={t}
          onPointerEnter={() => set(i)}
          onFocus={() => set(i)}
          onClick={() => select(i)}
          aria-pressed={selected === i}
        >
          {(hover ?? selected) === i && (
            <motion.i
              layoutId="highlight"
              style={{ borderRadius: 42 }}
              transition={{ type: "spring", stiffness: 420, damping: 29 }}
            />
          )}
          <span>{t}</span>
        </button>
      ))}
    </nav>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-slide-tabs">
        <Example />
      </main>
    </MotionConfig>
  );
}
