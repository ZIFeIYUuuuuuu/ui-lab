import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Film } from "lucide-react";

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
export default function FileConvertPipelinePill() {
  const [p, set] = useState(0);
  useTick(p < 100, 250, () => set((v) => Math.min(100, v + 5)));
  return (
    <section className={panel}>
      <header>
        <Film size={18} /> MOV → MP4
      </header>
      <h2>
        {p < 15
          ? "读取文件"
          : p < 100
            ? "正在转码 " + Math.round(((p - 15) / 85) * 100) + "%"
            : "转换完成"}
      </h2>
      <Bar value={p} />
      <footer>
        <button onClick={() => set(0)}>重播转换</button>
      </footer>
    </section>
  );
}
