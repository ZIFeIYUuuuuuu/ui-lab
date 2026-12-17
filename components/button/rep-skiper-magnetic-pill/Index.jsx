import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import {
  motion,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const x = useSpring(0, spring),
    y = useSpring(0, spring),
    tx = useTransform(x, (v) => v * 0.52),
    ty = useTransform(y, (v) => v * 0.52),
    reduce = useReducedMotion();
  return (
    <div
      className="magnetic-pill"
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.24);
        y.set((e.clientY - r.top - r.height / 2) * 0.31);
      }}
    >
      <motion.button whileTap={{ scale: 0.94 }} style={reduce ? {} : { x, y }}>
        <motion.span
          style={reduce ? {} : { x: tx, y: ty }}
          className="flex items-center gap-6"
        >
          Get in touch <ArrowUpRight />
        </motion.span>
      </motion.button>
    </div>
  );
}
