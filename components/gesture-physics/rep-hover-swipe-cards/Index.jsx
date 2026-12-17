import React, { useState, useRef } from "react";
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useTransform,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import "./style.css";
const images = [
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1500530855697-b586d89ba3ee.jpg", import.meta.url).href,
];

function Photo({ depth, i, advance, reduce }) {
  const moved = useRef(false);
  const x = useMotionValue(0),
    angle = useTransform(x, [-160, 160], [-23, 23]);
  return (
    <motion.button
      initial={false}
      animate={{ scale: 1 - depth * 0.05, y: -depth * 11, opacity: 1 }}
      variants={{
        out: (d) => ({
          x: reduce ? 0 : d * 540,
          opacity: 0,
          transition: { duration: reduce ? 0 : 0.32 },
        }),
      }}
      exit="out"
      style={{
        x,
        rotate: depth ? (depth === 2 ? -10 : 9) : reduce ? 0 : angle,
        zIndex: 4 - depth,
        pointerEvents: depth ? "none" : "auto",
      }}
      tabIndex={depth ? -1 : 0}
      drag={depth ? false : "x"}
      dragSnapToOrigin
      dragMomentum={false}
      onDragEnd={(_, info) => {
        let v = info.offset.x + info.velocity.x * 0.12;
        if (Math.abs(v) > 82) advance(Math.sign(v));
      }}
      onPointerDown={() => {
        moved.current = false;
      }}
      onDragStart={() => {
        moved.current = true;
      }}
      onClick={(e) => {
        if (!moved.current || e.detail === 0) advance(1);
      }}
    >
      <img draggable={false} alt="Travel photo" src={images[i]} />
      <small>FIELD TRIP / 0{i + 1}</small>
    </motion.button>
  );
}
function Example() {
  const reduce = useReducedMotion();
  const [index, set] = useState(0),
    [dir, side] = useState(1);
  function advance(d) {
    side(d);
    set((i) => i + 1);
  }
  return (
    <section>
      <AnimatePresence custom={dir}>
        {[2, 1, 0].map((depth) => (
          <Photo
            key={index + depth}
            depth={depth}
            i={(index + depth) % images.length}
            advance={advance}
            reduce={reduce}
          />
        ))}
      </AnimatePresence>
    </section>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-swipe-cards">
        <Example />
      </main>
    </MotionConfig>
  );
}
