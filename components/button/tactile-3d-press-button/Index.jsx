import React, { useState } from "react";
import { motion } from "motion/react";

export default function TactileThreeDPressButton() {
  const [count, setCount] = useState(0);
  return <div className="relative rounded-2xl bg-[#174ea6] pb-2">
    <motion.button className="h-14 rounded-full bg-[#1a73e8] px-8 font-medium text-white hover:bg-[#1765cc] cursor-pointer rounded-2xl!" whileTap={{ y: 7 }}
      transition={{ type: "spring", stiffness: 480, damping: 17 }}
      onClick={() => setCount(n => n + 1)}>↓　按下确认</motion.button>
    <output className="absolute top-full left-0 w-full pt-3 text-center text-xs text-[#5f6368]">已触发 {count} 次</output>
  </div>;
}
