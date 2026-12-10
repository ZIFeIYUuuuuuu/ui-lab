import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { House, Compass, Bookmark, Bell, User } from "lucide-react";
function Control() {
  const [current, setCurrent] = useState(0);
  const [hover, setHover] = useState(null);
  return (
    <nav
      aria-label="底栏"
      className="flex items-center rounded-full border border-[#dadce0] bg-white p-1.5 text-sm text-[#202124]"
    >
      {[House, Compass, Bookmark, Bell, User].map((Icon, i) => {
        const name = ["家", "览", "藏", "讯", "我"][i];
        return (
          <button
            key={name}
            aria-label={name}
            aria-current={i === current ? "page" : undefined}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => setCurrent(i)}
            className="relative grid size-12 place-items-center"
          >
            <motion.span animate={{ y: hover === i ? -3 : 0 }}>
              <Icon size={20} strokeWidth={1.6} />
            </motion.span>
            {hover === i && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-full mb-3 rounded-full bg-[#e8f0fe] px-3 py-1"
              >
                {name}
              </motion.span>
            )}
            {current === i && (
              <motion.i
                layoutId="dot"
                className="absolute bottom-1 size-1 rounded-full bg-[#1a73e8]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
export default function FloatingDockMinimal() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
