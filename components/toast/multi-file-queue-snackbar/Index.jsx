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
export default function MultiFileQueueSnackbar() {
  const [rows, set] = useState([12, 30, 6]);
  useTick(
    rows.some((v) => v >= 0 && v < 100),
    500,
    () =>
      set((old) =>
        old.map((v, i) => (v < 0 ? v : Math.min(100, v + [2, 3, 4][i]))),
      ),
  );
  return (
    <section className={panel}>
      <header>
        <Upload size={18} /> 上传队列
        <button className="ml-auto" onClick={() => set([0, 0, 0])}>
          全部重传
        </button>
      </header>
      {["Cover.png", "Storyboard.pdf", "Preview.mp4"].map((name, i) => (
        <div key={name} className="my-2 flex items-center gap-4">
          <div className="grow">
            <aside>
              {name} · {rows[i] < 0 ? "已取消" : rows[i] + "%"}
            </aside>
            <Bar value={Math.max(0, rows[i])} />
          </div>
          <button
            aria-label={
              name + (rows[i] < 0 || rows[i] === 100 ? "重试" : "取消")
            }
            onClick={() =>
              set((old) =>
                old.map((v, j) =>
                  j === i ? (v < 0 || v === 100 ? 0 : -1) : v,
                ),
              )
            }
          >
            {rows[i] < 0 || rows[i] === 100 ? "重试" : "取消"}
          </button>
        </div>
      ))}
    </section>
  );
}
