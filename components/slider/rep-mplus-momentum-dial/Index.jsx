import React, { useState, useRef, useEffect } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  animate,
  useMotionValue,
} from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(50),
    ref = useRef(null),
    reduce = useReducedMotion();

  const x = useMotionValue(-600);
  useEffect(() => x.on("change", (v) => set(Math.round(-v / 12))), []);
  return (
    <main className="panel">
      <small>EXPOSURE　 /　 ISO</small>
      <h1>{100 + n * 10}</h1>
      <div>
        <motion.article
          drag="x"
          dragConstraints={{ left: -1200, right: 0 }}
          dragElastic={0}
          dragMomentum={false}
          onDragEnd={(_, i) =>
            animate(
              x,
              Math.min(
                0,
                Math.max(
                  -1200,
                  Math.round((x.get() + i.velocity.x * 0.24) / 12) * 12,
                ),
              ),
              { duration: reduce ? 0 : 0.95, ease: [0.18, 0.76, 0.24, 1] },
            )
          }
          style={{ x }}
        >
          {Array.from({ length: 101 }, (_, i) => (
            <i key={i}>{i % 10 === 0 ? 100 + i * 10 : ""}</i>
          ))}
        </motion.article>
      </div>
    </main>
  );
}
