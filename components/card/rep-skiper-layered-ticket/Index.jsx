import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-layered-ticket">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [used, set] = useState(false),
    [x, tilt] = useState(0);
  return (
    <motion.button
      animate={{ rotateY: x, rotateX: x / 2 }}
      style={{ transformPerspective: 800 }}
      onPointerMove={(e) => {
        let b = e.currentTarget.getBoundingClientRect();
        tilt(((e.clientX - b.left) / b.width - 0.5) * 26);
      }}
      onPointerLeave={() => tilt(0)}
      onClick={() => set(!used)}
    >
      <small>LIVE • BERLIN　 /　 21:00</small>
      <strong>Afterglow</strong>
      <i style={{ backgroundPosition: x * 5 + "%" }} />
      <small>SEP 18　　 GATE 04　　 A–12</small>
      <aside>ADMIT ONE</aside>
      {used && (
        <motion.b
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: -16 }}
        >
          CHECKED
        </motion.b>
      )}
    </motion.button>
  );
}
