import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { HardDrive } from "lucide-react";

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
export default function StorageCleanupScanCard() {
  const [stage, set] = useState("idle"),
    [p, progress] = useState(0);
  useTick(stage === "scan" || stage === "clean", 200, () =>
    progress((v) =>
      stage === "scan" ? Math.min(100, v + 5) : Math.max(0, v - 10),
    ),
  );
  useEffect(() => {
    if (stage === "scan" && p === 100) set("ready");
    if (stage === "clean" && p === 0) set("done");
  }, [p, stage]);
  return (
    <section className={panel}>
      <header>
        <HardDrive size={18} /> 缓存空间
      </header>
      <h2>{Math.round((384 * p) / 100)} MB</h2>
      <Bar value={p} />
      <footer>
        <aside>{stage === "done" ? "已释放 384 MB" : "可释放空间"}</aside>
        <button
          disabled={stage === "scan" || stage === "clean"}
          onClick={() => set(stage === "ready" ? "clean" : "scan")}
        >
          {
            {
              idle: "扫描缓存",
              scan: "扫描中",
              ready: "立即清理",
              clean: "清理中",
              done: "扫描缓存",
            }[stage]
          }
        </button>
      </footer>
    </section>
  );
}
