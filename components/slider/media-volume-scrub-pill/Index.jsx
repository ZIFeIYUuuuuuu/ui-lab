import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX } from "lucide-react";

export default function MediaVolumeScrubPill() {
  const [volume, adjust] = useState(65),
    [last, remember] = useState(65),
    [open, expand] = useState(false);
  return (
    <motion.section
      layout
      className="rounded-full p-1 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div
        onMouseEnter={() => expand(true)}
        onMouseLeave={(e) =>
          expand(e.currentTarget.contains(document.activeElement))
        }
        onFocus={() => expand(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) expand(false);
        }}
        className="flex items-center"
      >
        <button
          aria-label={volume ? "静音" : "恢复音量"}
          onClick={() => {
            if (volume) remember(volume);
            adjust(volume ? 0 : last);
          }}
          className="grid size-10 place-items-center rounded-full bg-[#e8f0fe]"
        >
          {volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <motion.div
          animate={{ width: open ? 168 : 0 }}
          className="overflow-hidden"
        >
          <input
            aria-label="音量"
            type="range"
            value={volume}
            onChange={(e) => {
              const n = +e.target.value;
              adjust(n);
              if (n) remember(n);
            }}
            className="ml-3 w-36 accent-[#1a73e8]"
          />
        </motion.div>
      </div>
    </motion.section>
  );
}
