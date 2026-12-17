import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
const pics = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1441974231531-c6227db76b6e.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-accordion-deck">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [n, set] = useState(1);
  return (
    <section>
      {pics.map((p, i) => (
        <button
          key={p}
          aria-expanded={i === n}
          onClick={() => set(i)}
          onMouseEnter={() => set(i)}
          onFocus={() => set(i)}
        >
          <img src={p} alt="" />
          <b>{["Ridge", "Lagoon", "Ocean", "Forest"][i]}</b>
        </button>
      ))}
    </section>
  );
}
