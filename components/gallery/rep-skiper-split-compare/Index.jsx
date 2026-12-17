import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
const pics = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
  new URL("./assets/1441974231531-c6227db76b6e.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-split-compare">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [y, set] = useState(0);
  function move(v) {
    set((y) => y + v);
  }
  return (
    <section
      onWheel={(e) => move(e.deltaY * 0.25)}
      onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={(e) => e.buttons && move(-e.movementY * 0.5)}
    >
      {[1, -1].map((s, k) => (
        <div key={s}>
          {pics.slice(k * 3, k * 3 + 3).map((p, i) => (
            <img
              alt="Field study"
              key={i}
              src={p}
              style={{
                transform:
                  "translateY(" +
                  (((((i * 100 + s * y) % 300) + 450) % 300) - 150) +
                  "%)",
              }}
            />
          ))}
        </div>
      ))}
      <aside>
        <small>{24 + Math.round(Math.abs(y) % 100)} mm</small>
      </aside>
    </section>
  );
}
