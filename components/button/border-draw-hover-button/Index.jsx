import React, { useState } from "react";
import { motion } from "motion/react";

export default function BorderDrawHoverButton() {
  const [hover, setHover] = useState(false);
  const [count, setCount] = useState(0);
  return <motion.button className="relative h-14 w-44 cursor-pointer rounded-2xl bg-white text-[#202124]"
    onHoverStart={() => setHover(true)} onHoverEnd={() => setHover(false)}
    whileTap={{ scale: 0.97 }} onClick={() => setCount(n => n + 1)}>
    <svg aria-hidden="true" className="absolute inset-0" width="176" height="56" fill="none">
      <rect x="1" y="1" width="174" height="54" rx="15" stroke="#dadce0"/>
      <motion.rect x="1" y="1" width="174" height="54" rx="15" stroke="#1a73e8" strokeWidth="2"
        initial={{ pathLength: 0 }} animate={{ pathLength: hover ? 1 : 0 }} transition={{ type: "spring", stiffness: 75, damping: 18 }}/>
    </svg>{count ? "已查看 · " + count : "查看详情　→"}
  </motion.button>;
}
