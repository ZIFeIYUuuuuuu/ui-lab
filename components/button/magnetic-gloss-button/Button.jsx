import React, { useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { MousePointer2, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide shadow-[0_5px_15px_-6px_#4977ab66] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";

export default function MagneticGlossButton() {
  const [count, setCount] = useState(0);
  const x = useSpring(0),
    y = useSpring(0),
    gx = useMotionValue(50),
    gy = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, #5597ee, #0b57d0 72%)`;
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = (e.clientX - r.left) / r.width - 0.5,
      dy = (e.clientY - r.top) / r.height - 0.5;
    x.set(dx * 32);
    y.set(dy * 24);
    gx.set(50 + dx * 120);
    gy.set(50 + dy * 120);
  }
  return (
    <div
      className="grid place-items-center p-8"
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
        gx.set(50);
        gy.set(50);
      }}
    >
      <motion.button
        className={pill + " gap-3 px-7 py-4 text-white"}
        style={{ x, y, background: glow }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setCount(count + 1)}
      >
        {count ? <Check /> : <MousePointer2 />}
        {count ? "已触发 · " + count : "点击触发"}
      </motion.button>
    </div>
  );
}
