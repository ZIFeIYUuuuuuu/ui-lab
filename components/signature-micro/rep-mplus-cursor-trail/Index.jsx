import React, { useState, useRef } from "react";
import { motion, MotionConfig, useReducedMotion, animate } from "motion/react";
import "./style.css";
const sea = new URL("./assets/sea.jpg", import.meta.url).href;
const city = new URL("./assets/city.jpg", import.meta.url).href;
const desert = new URL("./assets/desert.jpg", import.meta.url).href;
const peak = new URL("./assets/peak.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const [cards, update] = useState([]),
    photos = [sea, city, desert, peak];
  function move(e) {
    let { left, top } = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - left,
      y = e.clientY - top,
      t = performance.now(),
      p = ref.current || { x: x - 60, y, t: t - 50 };
    if (Math.hypot(x - p.x, y - p.y) < 44) return;
    ref.current = { x, y, t };
    set(n + 1);
    update((a) => [
      ...a.slice(-8),
      {
        x,
        y,
        t,
        i: n,
        r: Math.max(-25, Math.min(25, ((x - p.x) * 12) / (t - p.t || 1))),
      },
    ]);
  }
  return (
    <main onPointerMove={move} onPointerDown={move}>
      <small>FIELD NOTES　 /　 01—04</small>
      <div>
        {photos.map((s, i) => (
          <img
            key={s}
            src={s}
            style={{
              transform:
                "translateX(" +
                (i - 1.5) * 38 +
                "px) rotate(" +
                (i - 1.5) * 12 +
                "deg)",
            }}
          />
        ))}
      </div>
      <h1>Wander.</h1>
      <small>Move your cursor ↗</small>
      {cards.map((c) => (
        <motion.img
          key={c.t}
          src={photos[c.i % 4]}
          style={{ left: c.x, top: c.y }}
          initial={{ scale: 0.35, rotate: -c.r }}
          animate={{
            scale: reduce ? 1 : [0.35, 1.1, 1, 1, 0.7],
            rotate: c.r,
            opacity: [1, 1, 1, 1, 0],
          }}
          transition={{ duration: reduce ? 0.25 : 1.1 }}
        />
      ))}
    </main>
  );
}
