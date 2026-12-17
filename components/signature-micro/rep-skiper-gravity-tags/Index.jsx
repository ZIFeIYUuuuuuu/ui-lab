import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-gravity-tags">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [n, set] = useState(5);
  return (
    <section>
      <button onClick={() => set(n === 10 ? 0 : n + 1)}>
        {n === 10 ? "Reset ↺" : "+ Drop tag"}
      </button>
      <div>
        {[
          "Motion",
          "Studio",
          "Design",
          "React",
          "Music",
          "Type",
          "Art",
          "Web",
          "UX",
          "Film",
        ]
          .slice(0, n)
          .map((v, i) => (
            <motion.span
              layout
              key={v}
              initial={{ y: -220, rotate: -45 }}
              animate={{ y: 0, rotate: [-7, 5, -3, 9, -5][i % 5] }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 13,
                mass: 1.2,
              }}
              style={{
                background: [
                  "#fb8f55",
                  "#be9bff",
                  "#d3fa6a",
                  "#ffacca",
                  "#88c8fb",
                ][i % 5],
              }}
            >
              {v}
            </motion.span>
          ))}
      </div>
    </section>
  );
}
