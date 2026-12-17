import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
const pics = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-mask-portal">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [shot, set] = useState({ n: 0 }),
    reduce = useReducedMotion();
  return (
    <button
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        set({
          n: shot.n + 1,
          x: e.detail ? e.clientX - b.left : b.width / 2,
          y: e.detail ? e.clientY - b.top : b.height / 2,
        });
      }}
    >
      {[shot.n - 1, shot.n]
        .filter((i) => i >= 0)
        .map((i) => (
          <img
            key={i}
            src={pics[i % pics.length]}
            alt=""
            ref={(el) => {
              if (el && i !== shot.n)
                el.getAnimations().forEach((a) => a.finish());
              if (el && i === shot.n && i && !reduce)
                el.animate(
                  [0, 150].map((r) => ({
                    clipPath:
                      "circle(" + r + "% at " + shot.x + "px " + shot.y + "px)",
                  })),
                  { duration: 850, easing: "cubic-bezier(.22,.65,.2,1)" },
                );
            }}
          />
        ))}
      <small>FIELD NOTES　 /　 0{(shot.n % 4) + 1}</small>
      <strong>{["Alpine", "Stillness", "Tidal", "Mist"][shot.n % 4]} ↗</strong>
    </button>
  );
}
