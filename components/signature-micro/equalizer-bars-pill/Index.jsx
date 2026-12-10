import React, { useState } from "react";
import { motion } from "motion/react";

export default function EqualizerBarsPill() {
  const [playing, setPlaying] = useState(false);
  return (
    <button
      aria-pressed={playing}
      onClick={() => setPlaying(!playing)}
      className="flex items-center gap-4 rounded-full border border-[#dadce0] bg-white px-6 py-3"
    >
      <span className="flex h-8 items-center gap-1">
        {[15, 24, 30, 20, 13].map((h, i) => (
          <motion.i
            key={i}
            className="w-1 rounded-full bg-[#1a73e8]"
            animate={{ height: playing ? [5, h, 8, h * 0.7, 5] : 5 }}
            transition={
              playing
                ? { duration: 0.68 + i * 0.09, repeat: Infinity }
                : { duration: 0.2 }
            }
          />
        ))}
      </span>
      {playing ? "播放中" : "已静音"}
    </button>
  );
}
