import React, { useState } from "react";
import { motion, MotionConfig, animate } from "motion/react";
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

  const [pos, show] = useState(null),
    tools = ["Pen", "Type", "Fill", "Move", "Crop", "Erase"];
  function menu(e) {
    e.preventDefault();
    let r = e.currentTarget.getBoundingClientRect(),
      m = Math.min(124, r.width / 2, r.height / 2);
    show({
      left: Math.max(m, Math.min(r.width - m, e.clientX - r.left)),
      top: Math.max(m, Math.min(r.height - m, e.clientY - r.top)),
    });
  }
  return (
    <main onContextMenu={menu} onClick={menu}>
      <h2>{tools[n]}</h2>
      <small>Right-click anywhere</small>
      {pos && (
        <nav style={pos}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              show(null);
            }}
          >
            ×
          </button>
          {tools.map((s, i) => (
            <motion.button
              key={s}
              initial={{ scale: 0 }}
              animate={{
                scale: 1,
                x: 82 * Math.sin((i * Math.PI) / 3),
                y: -82 * Math.cos((i * Math.PI) / 3),
              }}
              transition={{ type: "spring", delay: i * 0.022 }}
              onClick={(e) => {
                e.stopPropagation();
                set(i);
                show(null);
              }}
            >
              {s}
            </motion.button>
          ))}
        </nav>
      )}
    </main>
  );
}
