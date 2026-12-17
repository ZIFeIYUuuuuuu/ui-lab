import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import {
  motion,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { Aperture } from "lucide-react";
const photos = [
  new URL("./assets/1519681393784-d120267933ba.jpg", import.meta.url).href,
];
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const rotateX = useSpring(0, spring),
    rotateY = useSpring(0, spring),
    left = useTransform(rotateY, [-20, 20], ["-90%", "60%"]),
    reduce = useReducedMotion();
  return (
    <div
      className="glass-tilt"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        rotateX.set(30 * (0.5 - (e.clientY - r.top) / r.height));
        rotateY.set(40 * ((e.clientX - r.left) / r.width - 0.5));
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      <motion.article style={reduce ? {} : { rotateX, rotateY }}>
        <img src={photos[0]} alt="Alpine night" />
        <div>
          <Aperture />
          <small>NOCTURNE / 01</small>
          <strong>Alpine</strong>
        </div>
        <motion.i style={{ left }} />
      </motion.article>
    </div>
  );
}
