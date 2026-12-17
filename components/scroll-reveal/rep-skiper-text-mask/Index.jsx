import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useRef } from "react";
import {
  motion,
  useTransform,
  useReducedMotion,
  useScroll,
} from "motion/react";
const lines = ["Good things", "take time.", "Stay curious."];
function Letter({ char, index, progress }) {
  const range = [index / 36, (index + 5) / 36],
    opacity = useTransform(progress, range, [0.22, 1]),
    y = useTransform(progress, range, ["26%", "0%"]),
    reduce = useReducedMotion();
  return (
    <motion.span style={{ opacity, y: reduce ? 0 : y }}>{char}</motion.span>
  );
}
export default function Index() {
  const container = useRef(null),
    { scrollYProgress } = useScroll({ container }),
    p = useTransform(scrollYProgress, [0, 1], [0.28, 1]);
  let index = 0;
  return (
    <div className="text-mask" ref={container} tabIndex={0}>
      <section>
        <article>
          <h2>
            {lines.map((line) => (
              <div key={line}>
                {[...line].map((char) => (
                  <Letter
                    key={index}
                    index={index++}
                    progress={p}
                    char={char}
                  />
                ))}
              </div>
            ))}
          </h2>
          <small>↓ &nbsp; SCROLL</small>
        </article>
      </section>
    </div>
  );
}
