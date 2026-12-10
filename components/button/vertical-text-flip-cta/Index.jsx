import React, { useState } from "react";
import { motion } from "motion/react";

export default function VerticalTextFlipCTA() {
  const [active, setActive] = useState(false);
  const [booked, setBooked] = useState(false);
  return <motion.button className="h-14 rounded-full bg-[#1a73e8] px-8 font-medium text-white hover:bg-[#1765cc] cursor-pointer w-44" aria-label={booked ? "已预约，点击复位" : "预约体验"}
    onHoverStart={() => setActive(true)} onHoverEnd={() => setActive(false)}
    onClick={() => setBooked(!booked)}>
    <span className="block h-6 overflow-hidden">
      <motion.span className="block" animate={{ y: active && !booked ? -24 : 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 29 }}>
        <span className="block h-6">{booked ? "已预约　✓" : "预约体验　↗"}</span>
        <span className="block h-6">立即预约　→</span>
      </motion.span>
    </span>
  </motion.button>;
}
