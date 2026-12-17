import React, { useState } from "react";
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [i, set] = useState(0);
  return (
    <motion.section layout style={{ borderRadius: 24 }}>
      <motion.nav layout="position">
        {["Overview", "Tracks", "Credits"].map((v, j) => (
          <button key={v} aria-pressed={i === j} onClick={() => set(j)}>
            {i === j && (
              <motion.i layoutId="pill" style={{ borderRadius: 25 }} />
            )}
            <span>{v}</span>
          </button>
        ))}
      </motion.nav>
      <AnimatePresence mode="popLayout">
        <motion.div
          layout="position"
          key={i}
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {[
            ["Midnight Sessions", "Ambient • 4 tracks • 18 min"],
            [
              "01   Low Tide",
              "02   Altitude",
              "03   Afterglow",
              "04   Still Lake",
            ],
            ["Production — Alba", "Mix — Osa", "Mastering — Cleo"],
          ][i].map((t) => (
            <p key={t}>{t}</p>
          ))}
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-tabs-layout">
        <Example />
      </main>
    </MotionConfig>
  );
}
