import React, { useState } from "react";
import { motion } from "motion/react";
import { Orbit } from "lucide-react";
export default function Foil() {
  const [[x, y], set] = useState([0, 0]);
  return (
    <motion.div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set([
          (e.clientX - r.left) / r.width - 0.5,
          (e.clientY - r.top) / r.height - 0.5,
        ]);
      }}
      onPointerLeave={() => set([0, 0])}
      animate={{ rotateX: -y * 18, rotateY: x * 18 }}
      style={{
        transformPerspective: 900,
        background:
          "repeating-linear-gradient(115deg,transparent 0 3px,#fff2 4px,transparent 5px),linear-gradient(" +
          (115 + x * 75) +
          "deg,#232551,#9895ec 28%,#bcf5ff 40%,#e6baff 56%,#6575b2 72%,#282f5b)",
      }}
      className="w-72 h-44 rounded-2xl border border-white/50 p-5 text-white shadow-xl flex flex-col justify-between"
    >
      <Orbit size={48} strokeWidth={1} />
      <div>
        <small className="font-mono">OPTICAL MATERIAL / 01</small>
        <h2 className="text-3xl font-semibold tracking-tight">Prism foil</h2>
      </div>
    </motion.div>
  );
}
