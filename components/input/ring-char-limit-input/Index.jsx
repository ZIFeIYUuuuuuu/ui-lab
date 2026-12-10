import React, { useState } from "react";
import { motion } from "motion/react";

const frame =
  "relative flex w-[min(360px,88vw)] min-h-[54px] items-center gap-2 rounded-3xl border border-[#dadce0] bg-white px-4 text-[#202124] focus-within:border-[#1a73e8]";
const field = "min-w-0 flex-1 bg-transparent outline-none";

export default function RingCharLimitInput() {
  const [value, setValue] = useState("");
  const count = Array.from(value).length;
  return (
    <div className={frame}>
      <input
        className={field}
        aria-label="一句话简介"
        placeholder="一句话简介"
        value={value}
        onChange={(e) =>
          setValue(Array.from(e.target.value).slice(0, 40).join(""))
        }
      />
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <circle
          cx="14"
          cy="14"
          r="10"
          fill="none"
          stroke="#e8f0fe"
          strokeWidth="3"
        />
        <motion.circle
          cx="14"
          cy="14"
          r="10"
          fill="none"
          stroke={count >= 32 ? "#b65b12" : "#1a73e8"}
          strokeWidth="3"
          transform="rotate(-90 14 14)"
          animate={{ pathLength: count / 40 }}
        />
      </svg>
      <span className="whitespace-nowrap text-xs text-gray-600">
        剩余 {40 - count} 字
      </span>
    </div>
  );
}
