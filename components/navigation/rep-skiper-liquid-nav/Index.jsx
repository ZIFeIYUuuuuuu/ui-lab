import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [n, set] = useState(0),
    reduce = useReducedMotion(),
    id = React.useId();
  return (
    <nav className="liquid-nav flex relative">
      <svg width="0" height="0">
        <filter id={id}>
          <feGaussianBlur stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" />
        </filter>
      </svg>
      <div style={{ filter: "url(#" + id + ")" }}>
        {[180, 470].map((k) => (
          <motion.i
            key={k}
            animate={{ x: n * 100 + "%" }}
            transition={reduce ? { duration: 0 } : { ...spring, stiffness: k }}
          />
        ))}
      </div>
      {["Home", "Work", "About", "Inbox"].map((t, i) => (
        <button
          key={t}
          aria-pressed={i === n}
          className="relative flex-1"
          onClick={() => set(i)}
        >
          {t}
        </button>
      ))}
    </nav>
  );
}
