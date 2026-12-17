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
const photos = [
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
];
export default function Index() {
  const container = useRef(null),
    { scrollYProgress: p } = useScroll({ container }),
    clipPath = useTransform(
      p,
      [0, 0.9],
      ["inset(18% 19% round 34px)", "inset(0% 0% round 0px)"],
    ),
    scale = useTransform(p, [0, 1], [1, 1.22]),
    reduce = useReducedMotion();
  return (
    <div className="zoom-stage" ref={container} tabIndex={0}>
      <section>
        <article>
          <motion.div style={{ clipPath }}>
            <motion.img
              src={photos[0]}
              style={{ scale: reduce ? 1 : scale }}
              alt="Lake"
            />
            <h2>Elsewhere</h2>
            <small>↓</small>
          </motion.div>
        </article>
      </section>
    </div>
  );
}
