import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  MotionConfig,
  useSpring,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from "motion/react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0),
    velocity = useSpring(96, { stiffness: 70, damping: 16 }),
    [paused, pause] = useState(false),
    [hover, set] = useState(false),
    track = useRef(null);
  useEffect(() => {
    velocity.set(paused ? 0 : hover ? 10 : 96);
  }, [paused, hover, velocity]);
  useAnimationFrame((_, dt) => {
    if (!reduce && track.current)
      x.set(
        (x.get() - (velocity.get() * dt) / 1000) %
          (track.current.offsetWidth / 2),
      );
  });
  return (
    <button
      aria-pressed={paused}
      onClick={() => pause(!paused)}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
    >
      <motion.div ref={track} style={{ x }}>
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i}>
            Studio <b>✳</b> Motion <b>✳</b> Form <b>✳</b>{" "}
          </span>
        ))}
      </motion.div>
      <small>
        {paused ? "▶ RESUME" : hover ? "Ⅱ SLOW MOTION" : "LIVE • 01"}
      </small>
    </button>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-ticker-marquee">
        <Example />
      </main>
    </MotionConfig>
  );
}
