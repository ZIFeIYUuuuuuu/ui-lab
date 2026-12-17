import React, { useState, useRef } from "react";
import { motion, MotionConfig, animate } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);
  const ref = useRef(null);

  return (
    <main>
      <h1>
        {["Studio", "Projects", "Journal", "Contact"][ref.current || 0]}
        <sup>®</sup>
      </h1>
      <nav className={n ? "show" : ""}>
        {["Studio", "Projects", "Journal", "Contact"].map((s, i) => (
          <motion.button
            key={s}
            tabIndex={n ? 0 : -1}
            animate={{
              opacity: +!!n,
              x: n ? 0 : 100,
              y: n ? 0 : -55,
              rotate: n ? 0 : 15,
            }}
            transition={{
              type: "spring",
              delay: n ? i * 0.075 : 0,
              stiffness: 280,
              damping: 21,
            }}
            onClick={() => {
              ref.current = i;
              set(0);
            }}
          >
            {s} ↗
          </motion.button>
        ))}
      </nav>
      <button aria-label="Menu" aria-expanded={!!n} onClick={() => set(!n)}>
        <i />
        <i />
      </button>
    </main>
  );
}
