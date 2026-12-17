import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import "./styles.css";
export default function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="sk-scroll-spy">
        <View />
      </div>
    </MotionConfig>
  );
}
function View() {
  const ref = useRef(),
    [p, set] = useState(0),
    reduce = useReducedMotion();
  const titles = ["Origin", "Form", "Rhythm", "Finish"];
  return (
    <>
      <section
        ref={ref}
        onScroll={(e) => set(e.target.scrollTop / e.target.clientHeight)}
      >
        {titles.map((t, i) => (
          <article
            key={t}
            style={{
              background: ["#dfd9ce", "#c2d0bf", "#ffad86", "#abbadf"][i],
            }}
          >
            <small>DESIGN ESSAYS　 /　 0{i + 1}</small>
            <strong>{t}.</strong>
          </article>
        ))}
      </section>
      <nav>
        {titles.map((t, i) => (
          <button
            key={t}
            aria-current={Math.round(p) === i}
            onClick={() =>
              ref.current.scrollTo({
                top: i * ref.current.clientHeight,
                behavior: reduce ? "auto" : "smooth",
              })
            }
          >
            {t}
          </button>
        ))}
        <i style={{ width: (p / 3) * 90 + "%" }} />
      </nav>
    </>
  );
}
