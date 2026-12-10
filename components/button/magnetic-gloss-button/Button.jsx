import React, { useState } from "react";
import {
  motion,
  useSpring,
} from "motion/react";
import { MousePointer2, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--gm-muted)";

export default function MagneticGlossButton() {
  const [count, setCount] = useState(0);
  const x = useSpring(0),
    y = useSpring(0);
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = (e.clientX - r.left) / r.width - 0.5,
      dy = (e.clientY - r.top) / r.height - 0.5;
    x.set(dx * 32);
    y.set(dy * 24);
  }
  return (
    <div
      className="grid place-items-center p-8"
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.button
        className={pill + " bg-(--gm-primary) hover:bg-(--gm-primary-hover) gap-3 px-7 py-4 text-white"}
        style={{ x, y }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setCount(count + 1)}
      >
        {count ? <Check /> : <MousePointer2 />}
        {count ? "已触发 · " + count : "点击触发"}
      </motion.button>
    </div>
  );
}
