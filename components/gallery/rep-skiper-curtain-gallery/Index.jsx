import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
const photos = [
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1519681393784-d120267933ba.jpg", import.meta.url).href,
  new URL("./assets/1470071459604-3b5ec3a7fe05.jpg", import.meta.url).href,
];
export default function Index() {
  const [n, set] = useState(0),
    reduce = useReducedMotion();
  return (
    <button
      className="curtain-gallery relative overflow-hidden"
      onClick={() => set((n + 1) % 4)}
    >
      <img src={photos[(n + 3) % 4]} alt="" />
      {Array.from({ length: 8 }, (_, i) => (
        <motion.div
          key={n + "-" + i}
          initial={reduce ? false : { rotateX: -92, filter: "brightness(.25)" }}
          animate={{ rotateX: 0, filter: "brightness(1)" }}
          transition={{
            duration: 0.62,
            delay: i * 0.052,
            ease: [0.22, 0.7, 0.2, 1],
          }}
          style={{ top: i * 12.5 + "%" }}
        >
          <img style={{ top: -i * 100 + "%" }} src={photos[n]} alt="" />
        </motion.div>
      ))}
      <span className="flex gap-4 items-center">
        0{n + 1} / 04 <ArrowRight size={18} />
      </span>
    </button>
  );
}
