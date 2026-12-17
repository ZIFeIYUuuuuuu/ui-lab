import React, { useState, useRef, useEffect } from "react";
import { motion, MotionConfig, useReducedMotion, animate } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(2),
    ref = useRef(null),
    reduce = useReducedMotion();

  const [paused, pause] = useState(false);
  useEffect(() => {
    if (paused) return;
    let id = setInterval(() => set((x) => x + 1), 2100);
    return () => clearInterval(id);
  }, [paused]);
  let cities = ["Lisbon", "Tokyo", "New York", "Sydney", "Berlin", "Toronto"],
    amount = (i) => (((i + 1) * 13729) % 49000) / 100;
  const [total, add] = useState(() => amount(0) + amount(1) + amount(2));
  useEffect(() => {
    if (n > 2) add((v) => v + amount(n));
  }, [n]);
  return (
    <main>
      <header className="row spread">
        <b>Payments　·　Demo</b>
        <button onClick={() => pause(!paused)}>
          {paused ? "Resume" : "● Live"}
        </button>
      </header>
      <h1 key={n}>{"$" + total.toFixed(2)}</h1>
      {[n, n - 1, n - 2].map((i) => (
        <motion.div
          layout
          key={i}
          className="row"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <i>↗</i>
          {cities[(i + 6) % 6]}
          <b>+${amount(i).toFixed(2)}</b>
        </motion.div>
      ))}
    </main>
  );
}
