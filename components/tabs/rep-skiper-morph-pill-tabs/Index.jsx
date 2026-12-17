import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-morph-pill-tabs">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [n, set] = useState(0),
    id = React.useId();
  return (
    <motion.section layout>
      <nav>
        {["Overview", "Details", "Care"].map((v, i) => (
          <button aria-pressed={n === i} key={v} onClick={() => set(i)}>
            {n === i && <motion.i layoutId={id} />}
            <span>{v}</span>
          </button>
        ))}
      </nav>
      <motion.article
        key={n}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <small>OBJECT　/　014</small>
        <h2>{["Linen chair", "Materials", "Daily care"][n]}</h2>
        {
          [
            "A quiet seat for slow mornings.",
            "Steam-bent white oak frame with a handwoven linen seat. Finished with natural oil. Each piece carries a unique grain.",
            "Brush gently along the weave. Keep the frame away from direct heat.",
          ][n]
        }
      </motion.article>
    </motion.section>
  );
}
