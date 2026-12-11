import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Play,
  Pause,
  Music,
  SkipBack,
  SkipForward,
  Minimize2,
} from "lucide-react";

export default function MiniPiPPlayerPill() {
  const [mini, collapse] = useState(false),
    [track, select] = useState(0);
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
      seek((v) => Math.min(60, v + delta * 1));
    }, 100);
    return () => clearInterval(id);
  }, [playing, 1]);
  useEffect(() => {
    if (pos >= 60) play(false);
  }, [pos]);
  const toggle = () => {
    if (pos >= 60) seek(0);
    play(!playing);
  };
  const change = (n) => {
    select((track + n + 3) % 3);
    seek(0);
  };
  return (
    <motion.section
      layout
      className="rounded-full p-1 border border-[#dadce0] bg-white text-sm font-normal tabular-nums text-[#202124]"
    >
      {mini ? (
        <button
          aria-label="展开播放条"
          onClick={() => collapse(false)}
          className="grid size-10 place-items-center rounded-full bg-[#e8f0fe]"
        >
          <Music size={20} />
        </button>
      ) : (
        <div className="relative mx-4 my-2 flex items-center gap-4 pt-2">
          <i className="absolute inset-x-0 top-0 h-0.5 bg-[#d3e3fd]">
            <i
              style={{ width: (pos / 60) * 100 + "%" }}
              className="block h-full bg-[#1a73e8]"
            />
          </i>
          <span>{["晨光", "漫步", "晚风"][track]}</span>
          <button aria-label="上一首" onClick={() => change(-1)}>
            <SkipBack size={16} />
          </button>
          <button
            aria-label={playing ? "暂停" : "播放"}
            onClick={toggle}
            className="grid size-10 place-items-center rounded-full bg-[#1a73e8] text-white"
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button aria-label="下一首" onClick={() => change(1)}>
            <SkipForward size={16} />
          </button>
          <button aria-label="收起" onClick={() => collapse(true)}>
            <Minimize2 size={15} />
          </button>
        </div>
      )}
    </motion.section>
  );
}
