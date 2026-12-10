import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { MousePointer2 } from "lucide-react";
const prints = [
  "radial-gradient(circle,#184fff 35%,#edf4ff 36%)",
  "repeating-linear-gradient(45deg,#3170ff 0 7px,#cadfff 8px 15px)",
  "conic-gradient(#448aff 25%,white 0 50%,#96baff 0 75%,#1939af 0)",
  "repeating-radial-gradient(circle at bottom,#243ea3 0 4px,#e6f1ff 5px 10px)",
  "linear-gradient(135deg,#adcfff 48%,#1239a8 49% 65%,white 66%)",
];
export default function Trail() {
  const [cards, set] = useState([]),
    last = useRef(null),
    seq = useRef(0);
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    if (last.current && Math.hypot(x - last.current.x, y - last.current.y) < 24)
      return;
    last.current = { x, y };
    const id = seq.current++;
    set((a) => [...a.slice(-14), { x, y, id }]);
  }
  return (
    <div
      onPointerMove={move}
      onPointerLeave={() => (last.current = null)}
      className="relative overflow-hidden bg-white w-[min(420px,90vw)] h-48 rounded-2xl border border-slate-200 grid place-content-center justify-items-center gap-2 text-slate-500 text-sm"
    >
      <MousePointer2 size={20} />
      移动光标绘制轨迹
      {cards.map(({ x, y, id }) => (
        <motion.i
          key={id}
          className="pointer-events-none absolute w-14 h-16 rounded border-4 border-white shadow-md"
          style={{ left: x - 28, top: y - 32, background: prints[id % 5] }}
          initial={{ scale: 0.4, opacity: 1 }}
          animate={{
            scale: [0.4, 1, 1],
            rotate: ((id % 5) - 2) * 9,
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.8, times: [0, 0.34, 1] }}
          onAnimationComplete={() => set((a) => a.filter((v) => v.id !== id))}
        />
      ))}
    </div>
  );
}
