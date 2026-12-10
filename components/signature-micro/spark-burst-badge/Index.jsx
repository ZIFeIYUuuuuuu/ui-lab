import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

export default function SparkBurstBadge() {
  const [count, setCount] = useState(0);
  return (
    <button
      onClick={() => setCount(count + 1)}
      className="flex items-center gap-3 rounded-2xl border border-[#dadce0] bg-white px-5 py-4"
    >
      <span className="relative rounded-full bg-[#e8f0fe] p-2 text-[#1a73e8]">
        <Sparkles size={20} />
        {!!count &&
          Array.from({ length: 8 }, (_, i) => (
            <motion.i
              key={count + "-" + i}
              className="absolute left-1/2 top-1/2 size-1 rounded-full bg-[#1a73e8]"
              initial={{ opacity: 1 }}
              animate={{
                x: 32 * Math.cos((i * Math.PI) / 4),
                y: 32 * Math.sin((i * Math.PI) / 4),
                opacity: 0,
              }}
              transition={{ duration: 0.5 }}
            />
          ))}
      </span>
      灵感点亮{" "}
      <span className="border-l border-[#dadce0] pl-3 tabular-nums text-[#1a73e8]">
        {count}
      </span>
    </button>
  );
}
