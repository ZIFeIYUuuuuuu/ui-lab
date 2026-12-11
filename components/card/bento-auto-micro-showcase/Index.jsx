import React, { useState, useEffect } from "react";
import { motion } from "motion/react";

export default function BentoAutoMicroShowcase() {
  const [hover, setHover] = useState(null),
    [pin, setPin] = useState(null),
    [auto, setAuto] = useState(0);
  const focus = hover ?? pin ?? auto;
  useEffect(() => {
    if (hover !== null || pin !== null) return;
    const t = setInterval(() => setAuto((i) => 1 - i), 2800);
    return () => clearInterval(t);
  }, [hover, pin]);
  return (
    <main className="flex gap-3 w-full max-w-lg">
      {["速度波纹", "同步节点"].map((name, i) => (
        <motion.button
          key={name}
          animate={{ flexGrow: focus === i ? 1.3 : 1 }}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
          onClick={() => setPin(pin === i ? null : i)}
          aria-pressed={pin === i}
          className="basis-0 overflow-hidden rounded-2xl border border-[#dadce0] bg-white p-4 text-left"
        >
          <div className="relative grid place-items-center h-24 mb-3">
            {[0, 1, 2].map((j) => (
              <motion.span
                key={j}
                animate={{ scale: [0.86, 1, 0.86], opacity: [0.45, 1, 0.45] }}
                transition={{ repeat: Infinity, duration: 2.4, delay: j * 0.2 }}
                className="absolute rounded-full border-2 border-[#1a73e8]"
                style={
                  i
                    ? {
                        width: 22,
                        height: 22,
                        marginLeft: (j - 1) * 60,
                        background: j === 1 ? "#1a73e8" : "#e8f0fe",
                      }
                    : { width: 28 + j * 24, height: 18 + j * 17 }
                }
              />
            ))}
          </div>
          {name}
        </motion.button>
      ))}
    </main>
  );
}
