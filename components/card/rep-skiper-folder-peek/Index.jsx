import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Layers } from "lucide-react";
const photos = [
  new URL("./assets/1501785888041-af3ef285b470.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
];
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [open, set] = useState(false),
    reduce = useReducedMotion();
  return (
    <button
      className="folder-peek relative"
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
    >
      {photos.map((src, i) => (
        <motion.img
          key={src}
          src={src}
          alt=""
          animate={{
            rotate: (i - 1) * (open ? 20 : 6),
            x: (i - 1) * (open ? 61 : 26) + "%",
            y: open ? (i === 1 ? "-65%" : "-46%") : "-9%",
          }}
          transition={reduce ? { duration: 0 } : { ...spring, delay: i * 0.04 }}
        />
      ))}
      <motion.span
        animate={{
          rotateX: open ? -24 : 0,
          boxShadow: open ? "0 18px 25px #41200040" : "0 7px 12px #41200020",
        }}
        className="flex items-end justify-between"
      >
        Archives <Layers />
      </motion.span>
    </button>
  );
}
