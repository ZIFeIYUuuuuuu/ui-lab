import React, { useRef } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  animate,
  useMotionValue,
} from "motion/react";
import "./style.css";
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

  const x = useMotionValue(0),
    y = useMotionValue(0);
  function snap(_, info) {
    let size = ref.current.offsetWidth / 2;
    [x, y].forEach((v, i) => {
      let speed = info.velocity[i ? "y" : "x"];
      if (reduce) return v.set(v.get() + speed * 0.18 > size / 2 ? size : 0);
      animate(v, v.get() + speed * 0.18 > size / 2 ? size : 0, {
        type: "spring",
        velocity: speed,
        stiffness: 390,
        damping: 27,
        duration: reduce ? 0 : undefined,
      });
    });
  }
  return (
    <main ref={ref}>
      {["01", "02", "03", "04"].map((a) => (
        <span key={a}>{a}</span>
      ))}
      <motion.button
        drag
        dragMomentum={false}
        dragConstraints={ref}
        dragElastic={0.15}
        onDragEnd={snap}
        style={{ x, y }}
        whileDrag={{ rotate: -7, scale: 1.06 }}
      >
        ✳<b>Throw me</b>
      </motion.button>
    </main>
  );
}
