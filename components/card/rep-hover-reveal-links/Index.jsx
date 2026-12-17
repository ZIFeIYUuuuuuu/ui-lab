import React, { useState } from "react";
import { MotionConfig } from "motion/react";
import "./style.css";
const city = new URL("./assets/city.jpg", import.meta.url).href;
const desert = new URL("./assets/desert.jpg", import.meta.url).href;
const peak = new URL("./assets/peak.jpg", import.meta.url).href;
const sea = new URL("./assets/sea.jpg", import.meta.url).href;
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [n, set] = useState(0);

  return (
    <main>
      {["Cities", "Dunes", "Alpine", "Coast"].map((s, i) => (
        <button
          key={s}
          onPointerMove={(e) =>
            e.currentTarget.style.setProperty(
              "--x",
              Math.min(
                e.currentTarget.offsetWidth - 70,
                Math.max(
                  70,
                  e.clientX - e.currentTarget.getBoundingClientRect().left,
                ),
              ) + "px",
            )
          }
          onClick={() => set(i + 1)}
        >
          {[...s].map((a, j) => (
            <b key={j} style={{ transitionDelay: j * 30 + "ms" }}>
              {a}
            </b>
          ))}
          <em>{n === i + 1 ? "●" : "↗"}</em>
          <img src={[city, desert, peak, sea][i]} />
        </button>
      ))}
    </main>
  );
}
