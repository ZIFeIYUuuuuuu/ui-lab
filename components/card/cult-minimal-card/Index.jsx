import React, { useState } from "react";
import { motion } from "motion/react";

export default function Demo() {
  const [theme, setTheme] = useState(0);
  return (
    <button
      onClick={() => setTheme(1 - theme)}
      className="w-64 rounded-[24px] bg-neutral-100 p-2 text-left shadow-[inset_0_1px_1px_white,0_0_0_1px_#d4d4d4,0_3px_6px_#00000012]"
    >
      <div className="overflow-hidden rounded-[17px] bg-white ring-1 ring-black/5">
        <div
          className="relative h-24 overflow-hidden"
          style={{ background: theme ? "#dedbfa" : "#d4e7ff" }}
        >
          <motion.div
            animate={{ x: theme ? 75 : 0, rotate: theme ? 65 : 35 }}
            className="absolute -bottom-12 left-7 size-32 rounded-2xl bg-gradient-to-tr from-blue-800 to-blue-400"
          />
          <div className="absolute right-7 top-3 size-12 rounded-full bg-white/90" />
        </div>
        <div className="flex justify-between p-3">
          <b>{theme ? "暮色构成" : "晴空构成"}</b>
          <small className="text-slate-500">切换主题 ↗</small>
        </div>
      </div>
    </button>
  );
}
