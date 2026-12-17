import React, { useRef } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  animate,
  useMotionValue,
} from "motion/react";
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

  const y = useMotionValue(0);
  function dock(i) {
    if (reduce) return y.set((1 - i) * ref.current.clientHeight * 0.34);
    animate(y, (1 - i) * ref.current.clientHeight * 0.34, {
      type: "spring",
      stiffness: 380,
      damping: 31,
    });
  }
  return (
    <main ref={ref}>
      <img src={peak} />
      <small>SWITZERLAND　 /　 01</small>
      <motion.section
        drag="y"
        dragMomentum={false}
        dragConstraints={{
          top: -ref.current?.clientHeight * 0.34 || -140,
          bottom: ref.current?.clientHeight * 0.34 || 140,
        }}
        dragElastic={0.18}
        style={{ y }}
        onDragEnd={(_, i) =>
          dock(
            Math.max(
              0,
              Math.min(
                2,
                1 -
                  Math.round(
                    (y.get() + i.velocity.y * 0.16) /
                      ref.current.clientHeight /
                      0.34,
                  ),
              ),
            ),
          )
        }
      >
        <button
          onClick={() => dock(y.get() < 0 ? 0 : y.get() > 0 ? 1 : 2)}
          aria-label="Change height"
        />
        <h2>Alpine traverse</h2>
        <small>Valais　·　Switzerland</small>
        <p>12.4 km　　 4 h 20 m　　 +820 m</p>
        <h3>Trail notes</h3>Follow the ridge above the valley, then turn east at
        the saddle for a clear view of the snowfields.
      </motion.section>
    </main>
  );
}
