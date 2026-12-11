import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
const time = (value) =>
  [Math.floor(value / 60), Math.floor(value % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export default function VideoHoverFrameScrubber() {
  const [pos, seek] = useState(84),
    [preview, show] = useState(null);
  const point = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.round(
      Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 180,
    );
  };
  return (
    <motion.section
      layout
      className="rounded-3xl px-5 py-4 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div className="relative w-72">
        <div className="flex justify-between">
          <span>视频进度</span>
          <small>{time(pos)} / 03:00</small>
        </div>
        {preview !== null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring" }}
            style={{ left: Math.max(15, Math.min(85, preview / 1.8)) + "%" }}
            className="pointer-events-none absolute bottom-14 -ml-10 w-20 rounded-lg border border-[#dadce0] bg-white p-1 text-center"
          >
            <svg viewBox="0 0 80 34" className="rounded bg-[#e8f0fe]">
              <circle cx={8 + preview / 3} cy="10" r="6" fill="#1a73e8" />
              <path
                d={`M0 34 L${14 + preview / 6} 12 L48 28 L65 18 L80 34Z`}
                fill="#94baf1"
              />
            </svg>
            <small>{time(preview)}</small>
          </motion.div>
        )}
        <input
          aria-label="视频进度"
          type="range"
          max="180"
          value={pos}
          onPointerMove={(e) => show(point(e))}
          onPointerLeave={() => show(null)}
          onBlur={() => show(null)}
          onChange={(e) => {
            seek(+e.target.value);
            show(+e.target.value);
          }}
          className="mt-2 w-full accent-[#1a73e8]"
        />
      </div>
    </motion.section>
  );
}
