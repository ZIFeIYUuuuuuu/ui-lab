import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Music, Headphones, Heart, Radio } from "lucide-react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [p, set] = useState(null),
    [active, select] = useState(0);
  return (
    <div
      className="row"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set([
          e.clientX - r.left,
          e.clientY - r.top,
          [...e.currentTarget.children].map((b) => [
            b.offsetLeft + b.offsetWidth / 2,
            b.offsetTop + b.offsetHeight / 2,
          ]),
        ]);
      }}
      onPointerLeave={() => set(null)}
    >
      {[Headphones, Music, Radio, Heart].map((Icon, i) => {
        let x = p ? p[0] - p[2][i][0] : 0,
          y = p ? p[1] - p[2][i][1] : 0,
          d = Math.hypot(x, y),
          k = reduce ? 0 : d < 38 ? 0.4 : -0.16 * Math.max(0, 1 - d / 125);
        return (
          <motion.button
            key={i}
            aria-label={["Listen", "Songs", "Radio", "Favorites"][i]}
            aria-pressed={active === i}
            onClick={() => select(i)}
            animate={{
              x: x * k,
              y: y * k,
              scale: p && d < 38 && !reduce ? 1.12 : 1,
            }}
          >
            <Icon />
          </motion.button>
        );
      })}
    </div>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-magnetic-dock">
        <Example />
      </main>
    </MotionConfig>
  );
}
