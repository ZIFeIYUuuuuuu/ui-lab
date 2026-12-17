import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import "./style.css";
const images = [
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
];

function Example() {
  const reduce = useReducedMotion();
  const [p, set] = useState(null),
    [i, next] = useState(0);
  function track(e) {
    let box = e.currentTarget.getBoundingClientRect(),
      b = e.target.closest("button"),
      r = b?.getBoundingClientRect(),
      snap = b?.className === "next";
    set({
      x: (snap ? r.left : e.clientX) - box.left,
      y: (snap ? r.top : e.clientY) - box.top,
      width: snap ? r.width : 72,
      height: snap ? r.height : 38,
      snap,
    });
  }
  return (
    <section onPointerMove={track} onPointerLeave={() => set(null)}>
      <button onClick={() => next((i + 1) % 3)}>
        <img src={images[i]} alt="Alpine study" />
      </button>
      <button className="next" onClick={() => next((i + 1) % 3)}>
        Next photo <ArrowUpRight />
      </button>
      {p && (
        <motion.b
          initial={false}
          animate={{
            x: p.x - (p.snap ? 0 : 36),
            y: p.y - (p.snap ? 0 : 19),
            width: p.width,
            height: p.height,
          }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 650, damping: 37 }
          }
        >
          {p.snap ? "Next photo ↗" : "查看"}
        </motion.b>
      )}
    </section>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-smart-cursor">
        <Example />
      </main>
    </MotionConfig>
  );
}
