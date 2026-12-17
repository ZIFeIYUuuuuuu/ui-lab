import React, { useState, useEffect } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import "./style.css";
const face = new URL("./assets/face.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  const reduce = useReducedMotion();

  useEffect(() => {
    if (n === 1) {
      let id = setTimeout(() => set(2), reduce ? 100 : 2400);
      return () => clearTimeout(id);
    }
  }, [n]);
  return (
    <main className="panel">
      <small>AirDrop　 /　 Preview</small>
      <button className={"s" + n} onClick={() => set(n === 1 ? 0 : 1)}>
        {[0, 1, 2].map((i) => (
          <i key={i} style={{ animationDelay: i * 0.46 + "s" }} />
        ))}
        <img src={face} />
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="47" pathLength="1" />
        </svg>
        {n === 2 && <b>✓</b>}
      </button>
      <h2>Mira’s iPhone</h2>
      <p>{["Tap to share", "Sending…", "Sent ✓"][n]}</p>
    </main>
  );
}
