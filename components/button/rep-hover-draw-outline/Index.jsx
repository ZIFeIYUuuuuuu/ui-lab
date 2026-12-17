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
    <button onClick={() => set(!n)}>
      {n ? "Connected ✓" : "Connect ↗"}
      {[0, 1, 2, 3].map((i) => (
        <i key={i} style={{ "--i": i }} />
      ))}
    </button>
  );
}
