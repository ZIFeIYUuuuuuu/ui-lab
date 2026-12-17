import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import {
  motion,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
const photos = [
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
];
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [n, set] = useState(-1),
    x = useSpring(0, spring),
    y = useSpring(0, spring),
    reduce = useReducedMotion();
  return (
    <section
      className="hover-preview relative"
      onPointerLeave={() => set(-1)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) * 0.55);
        y.set((e.clientY - r.top) * 0.42);
      }}
    >
      {["Still Water", "Highlands", "Afterglow", "Sea Glass"].map((t, i) => (
        <button
          className="flex items-center gap-5 w-full"
          key={t}
          onPointerEnter={() => set(i)}
          onFocus={() => set(i)}
          onBlur={() => set(-1)}
        >
          <small>0{i + 1}</small>
          {t}
          <ArrowUpRight className="ml-auto" />
        </button>
      ))}
      <AnimatePresence>
        {n >= 0 && (
          <motion.img
            key={n}
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.78, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 5 }}
            exit={{ opacity: 0, scale: 0.87 }}
            transition={reduce ? { duration: 0 } : spring}
            src={photos[n]}
            alt=""
          />
        )}
      </AnimatePresence>
    </section>
  );
}
