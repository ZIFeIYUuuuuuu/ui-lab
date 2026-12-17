import React, { useState } from "react";
import { MotionConfig } from "motion/react";
import "./style.css";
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
    <button
      style={{ background: ["#c4a3ff", "#ff986e", "#bbff62"][n % 3] }}
      onClick={() => set(n + 1)}
    >
      Switch color　✳
    </button>
  );
}
