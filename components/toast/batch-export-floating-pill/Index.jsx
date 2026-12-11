import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";

const panel =
  "max-w-full rounded-[28px] border border-[#dadce0] bg-white px-5 py-4 text-[#202124] [&_header]:flex [&_header]:items-center [&_header]:gap-2 [&_header]:font-medium [&_svg]:text-[#1a73e8] [&_h2]:my-2 [&_h2]:text-xl [&_aside]:my-1 [&_aside]:text-xs [&_aside]:text-[#5f6368] [&_footer]:mt-3 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1 [&_button]:text-sm [&_button]:text-[#041e49] [&_button]:cursor-pointer";
function useTick(active, delay, tick) {
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [active, delay, tick]);
}

export default function BatchExportFloatingPill() {
  const files = [
    "cover",
    "intro",
    "chapter-1",
    "chapter-2",
    "credits",
    "notes",
  ];
  const [count, set] = useState(3),
    [open, toggle] = useState(false);
  useTick(count < 6, 1000, () => set((v) => Math.min(v + 1, 6)));
  function download() {
    const data = Object.fromEntries(
      files.map((name) => [name + ".txt", name + "\n"]),
    );
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "project-bundle.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className={panel}>
      <button aria-expanded={open} onClick={() => toggle(!open)}>
        <svg width="28" height="28" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r="14"
            fill="none"
            stroke="#d3e3fd"
            strokeWidth="4"
          />
          <motion.circle
            cx="18"
            cy="18"
            r="14"
            fill="none"
            stroke="#1a73e8"
            strokeWidth="4"
            transform="rotate(-90 18 18)"
            animate={{ pathLength: count / 6 }}
          />
        </svg>
        {count === 6 ? "打包完成" : "正在打包"} {count}/6{" "}
        <ChevronDown size={16} />
      </button>
      {open && (
        <ul className="grid grid-cols-2 gap-1 py-2 text-xs">
          {files.map((f, i) => (
            <li key={f}>
              {i < count ? "✓" : "·"} {f}.txt
            </li>
          ))}
        </ul>
      )}
      {count === 6 && <button onClick={download}>下载文件包</button>}
    </section>
  );
}
