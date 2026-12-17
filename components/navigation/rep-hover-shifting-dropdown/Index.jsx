import React, { useState } from "react";
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import { ChevronDown } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [i, set] = useState(null),
    [dir, direction] = useState(1);
  function open(j) {
    direction(j > i ? 1 : -1);
    set(j);
  }
  return (
    <nav
      onPointerLeave={() => set(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(null);
      }}
    >
      {["Products", "Pricing", "Blog"].map((t, j) => (
        <button
          key={t}
          aria-expanded={i === j}
          onPointerEnter={() => open(j)}
          onFocus={() => open(j)}
          onClick={() => open(j)}
        >
          {t}
          <ChevronDown size={14} />
        </button>
      ))}
      <AnimatePresence>
        {i !== null && (
          <motion.section
            layout
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              left: [0, 14, 32][i] + "%",
              width: [77, 72, 68][i] + "%",
              borderRadius: 16,
            }}
          >
            <motion.i layout style={{ left: [21, 50, 76][i] + "%" }} />
            <motion.div
              key={i}
              initial={{ x: reduce ? 0 : dir * 28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
            >
              {[
                ["Design studio", "Asset library", "Team workspace"],
                ["Starter • Free", "Pro • $29"],
                ["Studio notes", "Release log", "Interviews", "Tutorials"],
              ][i].map((t) => (
                <p key={t}>{t}</p>
              ))}
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </nav>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-shifting-dropdown">
        <Example />
      </main>
    </MotionConfig>
  );
}
