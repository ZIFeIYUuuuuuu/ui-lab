import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-feature-orbit">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [step, set] = useState(0),
    n = ((step % 6) + 6) % 6;
  const names = [
    "Capture",
    "Organize",
    "Compose",
    "Review",
    "Publish",
    "Measure",
  ];
  return (
    <section>
      <motion.div animate={{ rotate: -60 * step }}>
        {names.map((name, i) => (
          <button
            key={name}
            title={name}
            aria-pressed={n === i}
            onClick={() => set(step + ((i - n + 9) % 6) - 3)}
            style={{
              left: 50 + 50 * Math.sin((i * Math.PI) / 3) + "%",
              top: 50 - 50 * Math.cos((i * Math.PI) / 3) + "%",
            }}
          >
            <motion.span animate={{ rotate: 60 * step }}>
              {"✳◫✎◎↗▥"[i]}
            </motion.span>
          </button>
        ))}
      </motion.div>
      <motion.header
        key={n}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <small>0{n + 1} / 06</small>
        <h2>{names[n]}</h2>
        {
          [
            "Save a thought",
            "Sort by topic",
            "Shape your draft",
            "Collect feedback",
            "Go live",
            "Track reach",
          ][n]
        }
      </motion.header>
    </section>
  );
}
