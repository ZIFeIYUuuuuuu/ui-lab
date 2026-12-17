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
      <div className="sk-kinetic-strip">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [x, set] = useState(0),
    speed = useRef(0),
    raf = useRef(),
    reduce = useReducedMotion();
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  function move(v) {
    set((x) => x + v / Math.min(innerWidth * 0.4, 235));
  }
  function glide() {
    move((speed.current *= 0.94));
    if (Math.abs(speed.current) > 0.15)
      raf.current = requestAnimationFrame(glide);
  }
  return (
    <section
      onPointerDown={(e) => {
        cancelAnimationFrame(raf.current);
        speed.current = 0;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.buttons) {
          speed.current = e.movementX;
          move(e.movementX);
        }
      }}
      onPointerUp={() => !reduce && glide()}
      onWheel={(e) => move(-(e.deltaX || e.deltaY) * 0.4)}
    >
      {pics.map((p, i) => {
        const t = ((((i + x) % 6) + 9) % 6) - 3;
        return (
          <article
            key={i}
            style={{
              transform:
                "translateX(" + t * 100 + "%) rotateY(" + -t * 24 + "deg)",
              zIndex: 10 - Math.round(Math.abs(t) * 3),
            }}
          >
            <small>◆ PORTRA 400　 /　 0{i + 1}</small>
            <img src={p} alt="Landscape" />
          </article>
        );
      })}
      <footer>←　 DRAG TO EXPLORE　 →</footer>
    </section>
  );
}
