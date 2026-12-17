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
    const angle =
      (Math.atan2(
        e.clientX - r.left - r.width / 2,
        r.height / 2 - e.clientY + r.top,
      ) *
        180) /
      Math.PI;
    if (Math.abs(angle) < 160) set(clamp((angle + 135) / 2.7));
  }
  return (
    <div
      className="spring-dial relative"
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
      {Array.from({ length: 51 }, (_, i) => (
        <i
          key={i}
          style={{
            rotate: i * 5.4 - 135 + "deg",
            background: i * 2 <= n ? "#f99947" : "#565657",
          }}
        />
      ))}
      <motion.div
        animate={{ rotate: n * 2.7 - 135 }}
        transition={reduce ? { duration: 0 } : spring}
      >
        <b />
      </motion.div>
      <output>{n}</output>
      <Volume2 size={18} />
    </div>
  );
}
