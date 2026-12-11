import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Play, Pause } from "lucide-react";
const time = (value) =>
  [Math.floor(value / 60), Math.floor(value % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export default function VoiceMessageWaveformBar() {
  const [rate, speed] = useState(1);
  const [playing, play] = useState(false),
    [pos, seek] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    let previous = start;
    const id = setInterval(() => {
      const now = performance.now(),
        delta = (now - previous) / 1000;
      previous = now;
      seek((v) => Math.min(48, v + delta * rate));
    }, 100);
    return () => clearInterval(id);
  }, [playing, rate]);
  useEffect(() => {
    if (pos >= 48) play(false);
  }, [pos]);
  const toggle = () => {
    if (pos >= 48) seek(0);
    play(!playing);
  };
  return (
    <motion.section
      layout
      className="rounded-3xl px-5 py-4 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div className="flex items-center gap-3">
        <button
          aria-label={playing ? "暂停" : "播放"}
          onClick={toggle}
          className="grid size-10 place-items-center rounded-full bg-[#1a73e8] text-white"
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
        <div>
          <div className="flex h-10 items-center">
            {[
              9, 15, 23, 14, 32, 41, 26, 17, 31, 19, 12, 25, 35, 22, 39, 27, 13,
              18, 30, 22, 15, 25, 13, 8,
            ].map((h, i) => (
              <button
                key={i}
                aria-label={time(i * 2)}
                onClick={() => seek(i * 2)}
                className="grid h-12 w-2 place-items-center"
              >
                <motion.i
                  animate={{
                    height: h,
                    backgroundColor: i * 2 <= pos ? "#1a73e8" : "#d3e3fd",
                  }}
                  className="w-1 rounded-full"
                />
              </button>
            ))}
          </div>
          <small>{time(pos)} / 00:48</small>
        </div>
        <button onClick={() => speed(rate === 2 ? 1 : rate + 0.5)}>
          {rate.toFixed(1)}x
        </button>
      </div>
    </motion.section>
  );
}
