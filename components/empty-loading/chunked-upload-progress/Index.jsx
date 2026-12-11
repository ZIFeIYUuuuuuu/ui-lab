import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Upload } from "lucide-react";

const panel =
  "max-w-full w-[348px] rounded-3xl border border-[#dadce0] bg-white px-5 py-4 text-[#202124] [&_header]:flex [&_header]:items-center [&_header]:gap-2 [&_header]:font-medium [&_svg]:text-[#1a73e8] [&_h2]:my-2 [&_h2]:text-xl [&_aside]:my-1 [&_aside]:text-xs [&_aside]:text-[#5f6368] [&_footer]:mt-3 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1 [&_button]:text-sm [&_button]:text-[#041e49] [&_button]:cursor-pointer";
function useTick(active, delay, tick) {
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [active, delay, tick]);
}
function Bar({ value }) {
  return (
    <div
      role="progressbar"
      aria-label="进度"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 overflow-hidden rounded-full bg-[#e8f0fe]"
    >
      <motion.div
        className="h-full rounded-full bg-[#1a73e8]"
        animate={{ width: value + "%" }}
        transition={{ duration: 0.2 }}
      />
    </div>
  );
}
export default function ChunkedUploadProgress() {
  const [p, set] = useState(24),
    [paused, pause] = useState(false);
  useTick(!paused && p < 100, 500, () => set((v) => Math.min(100, v + 2)));
  return (
    <section className={panel}>
      <header>
        <Upload size={18} /> 分片上传
      </header>
      <h2>Field recordings.wav</h2>
      <Bar value={p} />
      <aside>
        {p}% ·{" "}
        {p === 100
          ? "上传完成"
          : paused
            ? "已暂停"
            : `${(14.2 + Math.sin(p - 24)).toFixed(1)} MB/s · 剩余 ${Math.ceil((100 - p) / 4)} 秒`}
      </aside>
      <footer>
        <button disabled={p === 100} onClick={() => pause(!paused)}>
          {paused ? "继续" : "暂停"}
        </button>
        <button
          onClick={() => {
            set(0);
            pause(false);
          }}
        >
          重传
        </button>
      </footer>
    </section>
  );
}
