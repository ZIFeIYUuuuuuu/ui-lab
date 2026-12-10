import React, { useState } from "react";
import { motion } from "motion/react";
import { Bookmark } from "lucide-react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
export default function TopAccentBarCard() {
  const [value, setValue] = useState(false);
  return (
    <motion.button
      initial="rest"
      animate="rest"
      whileHover="active"
      whileFocus="active"
      onClick={() => setValue(!value)}
      aria-pressed={!!value}
      className={surface + " w-80 overflow-hidden p-6"}
    >
      <motion.span
        variants={{ rest: { scaleX: 0 }, active: { scaleX: 1 } }}
        transition={{ type: "spring", stiffness: 330, damping: 31 }}
        className="absolute inset-x-0 top-0 h-[3px] origin-left bg-[#1a73e8]"
      />
      <Bookmark color="#1a73e8" />
      <h2 className="mt-5 text-xl">设计备忘录</h2>
      <p className="mt-2 text-sm text-gray-600">
        {value ? "已记录到工作空间" : "点击记录这份设计笔记"}
      </p>
    </motion.button>
  );
}
