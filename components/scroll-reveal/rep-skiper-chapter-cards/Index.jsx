import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
const pics = [
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
  new URL("./assets/1518837695005-2083093ee35b.jpg", import.meta.url).href,
  new URL("./assets/1441974231531-c6227db76b6e.jpg", import.meta.url).href,
];
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-chapter-cards">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const [p, set] = useState(0),
    reduce = useReducedMotion();
  return (
    <section onScroll={(e) => set(e.target.scrollTop / e.target.clientHeight)}>
      {pics.map((pic, i) => (
        <article
          key={pic}
          style={{
            top: 4 + i * 4 + "%",
            transform: reduce
              ? "none"
              : "scale(" +
                (1 - 0.09 * Math.min(1, Math.max(0, (p - i * 0.78) / 0.75))) +
                ")",
          }}
        >
          <img src={pic} alt="" />
          <small>CHAPTER　0{i + 1}　 /　 03</small>
          <b>{["Highlands", "Undertow", "Evergreen"][i]}</b>
        </article>
      ))}
      <footer />
    </section>
  );
}
