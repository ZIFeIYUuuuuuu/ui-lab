import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-corner-drawer">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [open, toggle] = useState(false),
    [page, set] = useState("Studio");
  return (
    <section onKeyDown={(e) => e.key === "Escape" && toggle(false)}>
      <small>✳　FORMA®</small>
      <strong>{page}.</strong>
      <motion.nav
        animate={{
          width: open ? "92%" : 54,
          height: open ? "94%" : 54,
          borderRadius: open ? 22 : 32,
        }}
        transition={{ type: "spring", damping: 20, stiffness: 210 }}
      >
        <button
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => toggle(!open)}
        >
          {open ? "×" : "☰"}
        </button>
        {open &&
          ["Studio", "Work", "Journal", "Contact"].map((v, i) => (
            <motion.button
              key={v}
              initial={{ x: 38, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.06 * i + 0.08 }}
              onClick={() => {
                set(v);
                toggle(false);
              }}
            >
              {v} ↗
            </motion.button>
          ))}
      </motion.nav>
    </section>
  );
}
