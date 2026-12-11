import React, { useState, useEffect } from "react";
import { motion } from "motion/react";

export default function AudioLevelVUMeter() {
  const [gain, choose] = useState(1),
    [level, setLevel] = useState(6);
  useEffect(() => {
    if (!gain) {
      setLevel(0);
      return;
    }
    const sample = () =>
      setLevel(Math.min(12, Math.round((3 + Math.random() * 6) * gain)));
    sample();
    const id = setInterval(sample, 180);
    return () => clearInterval(id);
  }, [gain]);
  return (
    <motion.section
      layout
      className="rounded-3xl px-5 py-4 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div className="w-56">
        <div className="flex justify-between">
          <span>麦克风电平</span>
          <small>{level ? -60 + level * 5 + " dB" : "−∞ dB"}</small>
        </div>
        <div className="my-4 flex items-end gap-1">
          {Array.from({ length: 12 }, (_, i) => (
            <motion.i
              key={i}
              style={{ height: 10 + i * 2 }}
              animate={{ backgroundColor: i < level ? "#1a73e8" : "#e8f0fe" }}
              className="flex-1 rounded-sm"
            />
          ))}
        </div>
        <div className="flex rounded-full bg-[#f8f9fa] p-1">
          {["静音", "正常", "增强"].map((name, i) => (
            <button
              aria-pressed={gain === i}
              key={name}
              onClick={() => choose(i)}
              className="flex-1 rounded-full py-1 text-xs aria-pressed:bg-[#d3e3fd]"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
