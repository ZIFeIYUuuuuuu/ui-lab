import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-thermal-card">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [p, set] = useState([45, 55]);
  return (
    <article
      onPointerMove={(e) => {
        let b = e.currentTarget.getBoundingClientRect();
        set([
          ((e.clientX - b.left) / b.width) * 100,
          ((e.clientY - b.top) / b.height) * 100,
        ]);
      }}
      style={{
        background:
          "radial-gradient(circle at " +
          p[0] +
          "% " +
          p[1] +
          "%,#fffce1,#ffed21 9%,#ff4524 21%,#da005e 30%,#4913b9 45%,#101340 72%)",
      }}
    >
      <small>◉　 THERMAL IMAGING　 /　 IR–01</small>
      <b>{(30 + p[0] * 0.08).toFixed(1)}°</b>
      <i />
    </article>
  );
}
