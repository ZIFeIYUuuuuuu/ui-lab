import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
const pics = [
  new URL("./assets/1470229722913-7c0e2dbbafd3.jpg", import.meta.url).href,
  new URL("./assets/1516280440614-37939bbacd81.jpg", import.meta.url).href,
  new URL("./assets/1493225457124-a3eb161ffa5f.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-vinyl-shelf">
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
          aria-pressed={n === i}
          onMouseEnter={() => set(i)}
          onClick={() => set(i)}
        >
          <div>
            <i style={{ backgroundImage: "url(" + p + ")" }} />
          </div>
          <img src={p} alt={["Signal", "Nocturne", "Frequencies"][i]} />
        </button>
      ))}
      <footer>
        ♫　{["Signal — Anya", "Nocturne — Mira", "Frequencies — Leon"][n]}　
        <small>33⅓ RPM</small>
      </footer>
    </section>
  );
}
