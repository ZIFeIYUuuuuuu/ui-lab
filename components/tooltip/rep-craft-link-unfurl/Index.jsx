import React, { useState } from "react";
import { motion, MotionConfig, animate } from "motion/react";
import "./style.css";
const peak = new URL("./assets/peak.jpg", import.meta.url).href;
const city = new URL("./assets/city.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  return (
    <main>
      <small>TRAVEL JOURNAL　 /　 04</small>From the quiet of{" "}
      <span onPointerEnter={() => set(1)} onPointerLeave={() => set(0)}>
        <button
          onClick={() => set(1)}
          onFocus={() => set(1)}
          onBlur={() => set(0)}
        >
          the Alps
        </button>
      </span>{" "}
      to the restless streets of{" "}
      <span onPointerEnter={() => set(2)} onPointerLeave={() => set(0)}>
        <button
          onClick={() => set(2)}
          onFocus={() => set(2)}
          onBlur={() => set(0)}
        >
          New York
        </button>
      </span>
      .
      {n > 0 && (
        <motion.aside
          key={n}
          initial={{ opacity: 0, y: 16, scale: 0.8, rotate: -4 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 430, damping: 23 }}
        >
          <img src={n === 1 ? peak : city} />
          <b>{n === 1 ? "The Alps" : "New York"} ↗</b>
          <small>
            {n === 1 ? "A walk above the snow line" : "Manhattan after dark"}
          </small>
        </motion.aside>
      )}
    </main>
  );
}
