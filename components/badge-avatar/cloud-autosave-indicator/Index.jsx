import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { CloudOff, CloudCheck, Pencil, RefreshCw } from "lucide-react";

const panel =
  "max-w-full rounded-[28px] border border-[#dadce0] bg-white px-5 py-4 text-[#202124] [&_header]:flex [&_header]:items-center [&_header]:gap-2 [&_header]:font-medium [&_svg]:text-[#1a73e8] [&_h2]:my-2 [&_h2]:text-xl [&_aside]:my-1 [&_aside]:text-xs [&_aside]:text-[#5f6368] [&_footer]:mt-3 [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_button]:inline-flex [&_button]:items-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:bg-[#e8f0fe] [&_button]:px-3 [&_button]:py-1 [&_button]:text-sm [&_button]:text-[#041e49] [&_button]:cursor-pointer";

export default function CloudAutosaveIndicator() {
  const [status, set] = useState("已保存"),
    [offline, network] = useState(false),
    [time, stamp] = useState(() => new Date().toLocaleTimeString());
  useEffect(() => {
    if (offline || status === "已保存") return;
    const id = setTimeout(() => {
      if (status === "编辑中") set("正在同步");
      else {
        set("已保存");
        stamp(new Date().toLocaleTimeString());
      }
    }, 1200);
    return () => clearTimeout(id);
  }, [offline, status]);
  const label = offline ? "离线待同步" : status,
    Icon = offline
      ? CloudOff
      : status === "已保存"
        ? CloudCheck
        : status === "编辑中"
          ? Pencil
          : RefreshCw;
  return (
    <section className={panel}>
      <header>
        <motion.span
          key={label}
          initial={{ scale: 0.8, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
        >
          <Icon size={21} />
        </motion.span>
        {label}
      </header>
      <aside>上次保存 {time}</aside>
      <footer>
        <button onClick={() => set("编辑中")}>编辑</button>
        <button
          onClick={() => {
            network(!offline);
            set("正在同步");
          }}
        >
          {offline ? "恢复联网" : "切换离线"}
        </button>
      </footer>
    </section>
  );
}
