import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Camera } from "lucide-react";
import "./style.css";
const images = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
];

function Example() {
  const reduce = useReducedMotion();
  const [[x, y], move] = useState([0, 0]);
  return (
    <motion.figure
      onPointerMove={(e) => {
        let r = e.currentTarget.getBoundingClientRect();
        move([
          (e.clientX - r.left) / r.width - 0.5,
          (e.clientY - r.top) / r.height - 0.5,
        ]);
      }}
      onPointerLeave={() => move([0, 0])}
      animate={{ rotateX: reduce ? 0 : -y * 32, rotateY: reduce ? 0 : x * 32 }}
    >
      <img src={images[0]} alt="Alpine peak" />
      <i
        style={{
          background:
            "linear-gradient(115deg,transparent " +
            (24 + x * 80) +
            "%,#fff6 " +
            (46 + x * 80) +
            "%,transparent " +
            (68 + x * 80) +
            "%)",
        }}
      />
      <small>
        <Camera /> 35 MM • 04
      </small>
      <strong>Summit</strong>
    </motion.figure>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-tilt-shine">
        <Example />
      </main>
    </MotionConfig>
  );
}
