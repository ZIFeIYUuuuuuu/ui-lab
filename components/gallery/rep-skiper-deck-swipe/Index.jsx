import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState, useRef } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";
import { MoveHorizontal } from "lucide-react";
const photos = [
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1519681393784-d120267933ba.jpg", import.meta.url).href,
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
];
const spring = { type: "spring", stiffness: 320, damping: 24 };
export default function Index() {
  const [n, set] = useState(0),
    dir = useRef(1),
    reduce = useReducedMotion();
  return (
    <div className="deck-swipe relative">
      <AnimatePresence custom={dir.current}>
        {[2, 1, 0].map((i) => (
          <Photo key={n + i} {...{ n, i, set, dir, reduce }} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Photo({ n, i, set, dir, reduce }) {
  const x = useMotionValue(0),
    rotate = useTransform(x, [-160, 160], [-22, 22]),
    rotateY = useTransform(x, [-160, 160], [24, -24]);
  return (
    <motion.button
      style={i ? { zIndex: 3 - i } : { zIndex: 3, x, rotate, rotateY }}
      initial={false}
      animate={
        i
          ? { rotate: i === 2 ? -10 : 9, y: -7 * i, scale: 1 - 0.04 * i }
          : { y: 0, scale: 1 }
      }
      variants={{
        gone: (d) => ({
          x: d * 550,
          y: -120,
          rotate: d * 38,
          opacity: 0,
          transition: { duration: reduce ? 0 : 0.38 },
        }),
      }}
      exit="gone"
      transition={spring}
      drag={i ? false : "x"}
      dragSnapToOrigin
      onDragEnd={(_, v) => {
        if (Math.abs(v.offset.x) > 65 || Math.abs(v.velocity.x) > 550) {
          dir.current = Math.sign(v.offset.x || v.velocity.x);

          set(n + 1);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") set(n + 1);
      }}
      tabIndex={i ? -1 : 0}
    >
      <img draggable={false} src={photos[(n + i) % 4]} alt="" />
      <span className="flex justify-between items-center">
        Frame / 0{((n + i) % 4) + 1}
        <MoveHorizontal size={18} />
      </span>
    </motion.button>
  );
}
