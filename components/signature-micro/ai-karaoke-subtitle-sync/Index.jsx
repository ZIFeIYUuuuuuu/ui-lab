import React, { useState, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";

const panel =
  "w-full max-w-[460px] rounded-2xl border border-[#dadce0] bg-white p-5 text-[#202124]";
const pill =
  "cursor-pointer rounded-full bg-[#e8f0fe] px-4 py-2 text-sm text-[#041e49] hover:bg-[#d3e3fd] aria-pressed:bg-[#1a73e8] aria-pressed:text-white";

const words = ["镜头", "穿过", "山谷，", "追随", "第一束", "晨光。"];
function Preview() {
  const [index, seek] = useState(0),
    [playing, play] = useState(true);
  useEffect(() => {
    if (playing) {
      const t = setTimeout(
        () => (index === words.length - 1 ? play(false) : seek(index + 1)),
        700,
      );
      return () => clearTimeout(t);
    }
  }, [index, playing]);
  return (
    <section className={panel}>
      <header className="flex justify-between">
        <h2>字幕同步</h2>
        <small>CC</small>
      </header>
      <div className="my-5 flex justify-center">
        {words.map((word, i) => (
          <motion.button
            key={word}
            aria-pressed={index === i}
            className="relative rounded-md px-1.5 py-2 aria-pressed:bg-[#e8f0fe] aria-pressed:text-[#1a73e8]"
            animate={{ y: index === i ? -3 : 0 }}
            onClick={() => seek(i)}
          >
            {word}
            {index === i && (
              <motion.i
                layoutId="cursor"
                className="absolute inset-x-1 bottom-0 h-0.5 bg-[#1a73e8]"
              />
            )}
          </motion.button>
        ))}
      </div>
      <button
        className={pill}
        onClick={() => {
          if (!playing && index === 5) seek(0);
          play(!playing);
        }}
      >
        {playing ? "暂停" : "播放"}
      </button>
    </section>
  );
}

export default function AIKaraokeSubtitleSync() {
  return (
    <MotionConfig reducedMotion="user">
      <Preview />
    </MotionConfig>
  );
}
