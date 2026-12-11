import React, { useState } from "react";
import { motion } from "motion/react";
const pill =
  "rounded-full border border-[#dadce0] bg-white px-3 py-1.5 text-sm aria-pressed:bg-[#e8f0fe]";

export default function AppleViewportZoomStage() {
  const [zoom, setZoom] = useState(0);
  return (
    <main className="w-full max-w-lg text-center">
      <div className="relative h-40 grid place-items-center">
        <motion.div
          animate={{ scale: 0.78 + (0.22 * zoom) / 100 }}
          className="w-60 h-36 rounded-2xl bg-white border border-[#dadce0] p-2"
        >
          <div className="relative overflow-hidden rounded-xl h-full bg-[#e8f0fe]">
            <div className="absolute size-36 rounded-full bg-[#d3e3fd] -bottom-16 left-5" />
            <div className="absolute size-28 border-[18px] border-[#1a73e8] rounded-full -top-8 right-4" />
            <motion.span
              animate={{ opacity: zoom / 100 }}
              className="absolute right-2 top-2 rounded-full bg-white px-2 text-xs"
            >
              超清视窗
            </motion.span>
          </div>
        </motion.div>
      </div>
      <div className="flex justify-center items-center gap-2 mt-3">
        {[0, 50, 100].map((v, i) => (
          <button
            key={v}
            className={pill}
            aria-pressed={zoom === v}
            onClick={() => setZoom(v)}
          >
            {["全景", "靠近", "细节"][i]}
          </button>
        ))}
        <input
          aria-label="视窗缩放"
          className="w-24 accent-[#1a73e8]"
          type="range"
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
        />
      </div>
    </main>
  );
}
