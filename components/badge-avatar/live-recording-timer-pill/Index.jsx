import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Check, Play, Pause, Square } from "lucide-react";
const time = (value) =>
  [Math.floor(value / 60), Math.floor(value % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export default function LiveRecordingTimerPill() {
  const [saved, save] = useState(false);
  const [playing, play] = useState(true),
    [pos, seek] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    let previous = start;
    const id = setInterval(() => {
      const now = performance.now(),
        delta = (now - previous) / 1000;
      previous = now;
      seek((v) => Math.min(86400, v + delta * 1));
    }, 100);
    return () => clearInterval(id);
  }, [playing, 1]);
  useEffect(() => {
    if (pos >= 86400) play(false);
  }, [pos]);
  const toggle = () => {
    if (pos >= 86400) seek(0);
    play(!playing);
  };
  return (
    <motion.section
      layout
      className="rounded-3xl px-5 py-4 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      <div className="flex items-center gap-4">
        {saved ? (
          <Check size={16} />
        ) : (
          <motion.i
            animate={{ opacity: playing ? [1, 0.35, 1] : 0.4 }}
            transition={{ duration: 1.4, repeat: playing ? Infinity : 0 }}
            className="size-2.5 rounded-full bg-[#d93025]"
          />
        )}
        <span>{saved ? "录制已保存" : playing ? "录制中" : "已暂停"}</span>
        <strong className="font-normal">{time(pos)}</strong>
        {saved ? (
          <button
            onClick={() => {
              save(false);
              seek(0);
              play(true);
            }}
          >
            重新录制
          </button>
        ) : (
          <>
            <button
              aria-label={playing ? "暂停" : "播放"}
              onClick={toggle}
              className="grid size-10 place-items-center rounded-full bg-[#1a73e8] text-white"
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button
              aria-label="停止并保存"
              onClick={() => {
                play(false);
                save(true);
              }}
            >
              <Square size={17} />
            </button>
          </>
        )}
      </div>
    </motion.section>
  );
}
