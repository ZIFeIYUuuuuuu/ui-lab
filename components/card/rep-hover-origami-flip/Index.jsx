import React, { useState, useEffect } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Aperture, Triangle, Hexagon, Diamond } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [i, set] = useState(0),
    [fold, flip] = useState(false);
  function start() {
    if (reduce) set((i + 1) % 4);
    else flip(true);
  }
  useEffect(() => {
    if (!reduce && !fold) {
      let timer = setTimeout(start, 2700);
      return () => clearTimeout(timer);
    }
  }, [fold, i, reduce]);
  function face(n, bottom) {
    const Icon = [Triangle, Hexagon, Diamond, Aperture][n % 4];
    return (
      <div className={bottom ? "bottom" : "top"}>
        <span
          style={{
            background: ["#f4f4ef", "#ff6945", "#95a7fc", "#e4ff61"][n % 4],
          }}
        >
          <Icon size={104} strokeWidth={3} />
        </span>
      </div>
    );
  }
  return (
    <button aria-label="Flip logo" onClick={start}>
      {face(i + 1, false)}
      {face(i, true)}
      <motion.section
        key={i}
        initial={{ rotateX: 0 }}
        animate={{ rotateX: fold ? -180 : 0 }}
        transition={{ duration: reduce ? 0 : 0.68, ease: [0.6, 0.02, 0.3, 1] }}
        onAnimationComplete={() => {
          if (fold) {
            set((i + 1) % 4);
            flip(false);
          }
        }}
      >
        {face(i, false)}
        {face(i + 1, true)}
      </motion.section>
    </button>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-origami-flip">
        <Example />
      </main>
    </MotionConfig>
  );
}
