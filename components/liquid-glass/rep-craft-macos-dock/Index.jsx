import React, { useState, useRef } from "react";
import { MotionConfig, useReducedMotion, animate } from "motion/react";
import "./style.css";
const peak = new URL("./assets/peak.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const [open, toggle] = useState([]),
    [x, move] = useState(-300);
  return (
    <main style={{ backgroundImage: "url(" + peak + ")" }}>
      <nav
        className="row"
        onPointerMove={(e) => move(e.clientX)}
        onPointerLeave={() => move(-300)}
        ref={ref}
      >
        {["Mail", "Safari", "Music", "Photos", "Notes"].map((s, i) => {
          let r = ref.current?.children[i]?.getBoundingClientRect(),
            d = r
              ? Math.min(1, Math.abs(x - r.left - r.width / 2) / (r.width * 2))
              : 1;
          return (
            <button
              key={s}
              aria-label={s}
              aria-pressed={open.includes(i)}
              onClick={(e) => {
                toggle(
                  open.includes(i) ? open.filter((a) => a !== i) : [...open, i],
                );
                if (!reduce)
                  e.currentTarget.animate(
                    { translate: ["0", "0 -30px", "0", "0 -10px", "0"] },
                    500,
                  );
              }}
            >
              <span
                style={{
                  scale: reduce ? 1 : 1 + 0.26 * (1 + Math.cos(d * Math.PI)),
                }}
              >
                {["✉", "➤", "♫", "✿", "≡"][i]}
              </span>
            </button>
          );
        })}
      </nav>
    </main>
  );
}
