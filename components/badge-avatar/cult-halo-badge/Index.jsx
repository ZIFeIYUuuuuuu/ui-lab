import React, { useState } from "react";
import { motion } from "motion/react";

export default function Demo() {
  const [status, setStatus] = useState(0);
  const color = ["#498df2", "#9b69ee", "#4ca6be"][status];
  return (
    <motion.button
      animate={{ boxShadow: "0 0 18px " + color + "55, 0 2px 5px #18233b20" }}
      style={{
        background: "linear-gradient(115deg," + color + ",#fff," + color + ")",
      }}
      onClick={() => setStatus((status + 1) % 3)}
      className="rounded-full p-[2px]"
    >
      <span className="flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-700">
        <motion.i
          animate={{ backgroundColor: color }}
          className="size-2 rounded-full"
        />
        {["在线", "同步中", "稳定"][status]}
      </span>
    </motion.button>
  );
}
