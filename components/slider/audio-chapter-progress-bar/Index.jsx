import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Play, Pause } from "lucide-react";
const time = (value) =>
  [Math.floor(value / 60), Math.floor(value % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export default function AudioChapterProgressBar() {
  const [hover, setHover] = useState(null);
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
      seek((v) => Math.min(90, v + delta * 1));
    }, 100);
    return () => clearInterval(id);
  }, [playing, 1]);
  useEffect(() => {
    if (pos >= 90) play(false);
  }, [pos]);
  const toggle = () => {
    if (pos >= 90) seek(0);
    play(!playing);
  };
  return (
    <motion.section
      layout
      className="rounded-3xl px-5 py-4 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div className="flex items-center gap-4">
        <button
          aria-label={playing ? "暂停" : "播放"}
          onClick={toggle}
          className="grid size-10 place-items-center rounded-full bg-[#1a73e8] text-white"
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
        <div className="w-60">
          <div className="mb-2 flex justify-between">
            <span>
              {
                ["开场", "演示", "总结"][
                  hover ?? Math.min(2, Math.floor(pos / 30))
                ]
              }
            </span>
            <small>{time(pos)} / 01:30</small>
          </div>
          <div className="flex gap-1">
            {["开场", "演示", "总结"].map((name, i) => (
              <button
                key={name}
                aria-label={name}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  seek(
                    i * 30 +
                      (e.detail ? ((e.clientX - r.left) / r.width) * 30 : 0),
                  );
                }}
                className="group flex h-6 flex-1 items-center"
              >
                <i className="h-2 w-full overflow-hidden rounded-full bg-[#d3e3fd] group-hover:bg-[#a9c7f7]">
                  <i
                    style={{
                      width:
                        Math.min(100, Math.max(0, (pos - i * 30) / 0.3)) + "%",
                    }}
                    className="block h-full bg-[#1a73e8]"
                  />
                </i>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
