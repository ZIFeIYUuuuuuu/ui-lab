import React, { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Sun, X } from "lucide-react";
import "./styles.css";
export default function ControlTile() {
  const [expanded, set] = useState(false),
    [level, change] = useState(64),
    reduce = useReducedMotion(),
    toggle = useRef(null),
    start = useRef(null);
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 420, damping: 34 };
  function collapse() {
    set(false);
    toggle.current.focus();
  }
  return (
    <section
      className="ict"
      onKeyDown={(e) => {
        if (e.key === "Escape") collapse();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) collapse();
      }}
    >
      <motion.div
        whileTap={expanded || reduce ? {} : { scale: 0.93 }}
        initial={false}
        animate={{
          width: expanded ? 128 : 84,
          height: expanded ? "min(72vh, 345px)" : "min(53vh, 176px)",
          borderRadius: expanded ? 42 : 31,
        }}
        transition={spring}
        className="meter"
      >
        <div className="fill" style={{ height: level + "%" }} />
        <motion.button
          ref={toggle}
          aria-label="Brightness"
          aria-expanded={expanded}
          whileTap={reduce ? {} : { scale: 0.88 }}
          transition={spring}
          onClick={() => set((v) => !v)}
        >
          <motion.span
            animate={{
              rotate: reduce ? 0 : level * 1.8,
              scale: expanded ? 1.25 : 1,
            }}
            transition={spring}
          >
            <Sun size={32} strokeWidth={2.4} />
          </motion.span>
        </motion.button>
        {expanded && (
          <input
            autoFocus
            onPointerDown={(e) => {
              start.current = { y: e.clientY, level };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              if (start.current && Math.abs(start.current.y - e.clientY) < 4) {
                change(start.current.level);
                collapse();
              }
              start.current = null;
            }}
            aria-label="Brightness level"
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={level}
            onChange={(e) => change(+e.target.value)}
          />
        )}
      </motion.div>
      {expanded && (
        <>
          <output>{Math.round(level)}%</output>
          <button className="close" aria-label="Close" onClick={collapse}>
            <X size={18} />
          </button>
        </>
      )}
    </section>
  );
}
