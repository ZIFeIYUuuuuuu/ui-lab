import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-lens-cursor">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [p, set] = useState([0, 0]),
    [hot, focus] = useState(false);
  return (
    <section
      onPointerMove={(e) => {
        let b = e.currentTarget.getBoundingClientRect();
        set([
          e.clientX - b.left - b.width / 2,
          e.clientY - b.top - b.height / 2,
        ]);
      }}
    >
      <small>STUDIO　 /　 SELECTED WORK</small>
      <strong
        onPointerEnter={() => focus(true)}
        onPointerLeave={() => focus(false)}
      >
        In Focus.
      </strong>
      <motion.i
        animate={{ x: p[0], y: p[1], scale: hot ? 1 : 0.23 }}
        transition={{ type: "spring", stiffness: 240, damping: 23 }}
      />
    </section>
  );
}
