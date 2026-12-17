import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Volume2 } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [n, set] = useState(56),
    reduce = useReducedMotion(),
    clamp = (v) => Math.round(Math.max(0, Math.min(100, v)));
  function move(e) {
    const b = e.currentTarget,
      r = b.getBoundingClientRect();
    if (!b.hasPointerCapture(e.pointerId)) return;
    set(((e.clientX - r.left) / r.width) * 100);
  }
  const stretch = Math.sign(n - clamp(n)) * Math.sqrt(Math.abs(n - clamp(n)));
  return (
    <div
      className="range-pill"
      role="slider"
      aria-label="Volume"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamp(n)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow"))
          set(clamp(n + (/Right|Up/.test(e.key) ? 1 : -1)));
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onLostPointerCapture={() => set(clamp(n))}
    >
      <motion.div
        animate={{
          scaleX: 1 + Math.abs(stretch) * 0.018,
          scaleY: 1 - Math.abs(stretch) * 0.013,
          x: stretch * 3,
        }}
        transition={reduce ? { duration: 0 } : spring}
      >
        <i style={{ width: clamp(n) + "%" }} />
        <span className="relative flex items-center justify-between">
          <Volume2 />
          {clamp(n)}%
        </span>
      </motion.div>
    </div>
  );
}
