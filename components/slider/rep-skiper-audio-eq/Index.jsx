import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-audio-eq">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [levels, set] = useState([4, -4, 7, 0, 5]);
  return (
    <section>
      <header>
        Equalizer <button onClick={() => set([0, 0, 0, 0, 0])}>Reset ↺</button>
      </header>
      <svg viewBox="0 0 300 85">
        <motion.path
          animate={{
            d:
              "M0 42 " +
              levels
                .map(
                  (v, i) =>
                    "C " +
                    i * 60 +
                    " " +
                    (42 - (levels[i - 1] || 0) * 3) +
                    " " +
                    i * 60 +
                    " " +
                    (42 - v * 3) +
                    " " +
                    (30 + i * 60) +
                    " " +
                    (42 - v * 3),
                )
                .join(" ") +
              " T300 42",
          }}
          stroke="#cefd76"
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <div>
        {levels.map((v, i) => (
          <label key={i}>
            <small>
              {v > 0 ? "+" : ""}
              {v}
            </small>
            <input
              aria-label="Gain (dB)"
              type="range"
              min="-12"
              max="12"
              value={v}
              onChange={(e) =>
                set(levels.map((a, j) => (i === j ? +e.target.value : a)))
              }
            />
            {["60", "250", "1k", "4k", "16k"][i]}
          </label>
        ))}
      </div>
    </section>
  );
}
