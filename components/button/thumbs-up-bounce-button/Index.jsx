import React, { useState } from "react";
import { motion } from "motion/react";
import { ThumbsUp } from "lucide-react";

const base =
  "inline-flex items-center justify-center gap-3 rounded-full px-5 py-3 font-normal cursor-pointer";
const active = "bg-[#d3e3fd] text-[#041e49]";
const white = "border border-[#dadce0] bg-white text-[#202124]";
const blue = "bg-[#1a73e8] text-white hover:bg-[#1765cc]";

export default function ThumbsUpBounceButton() {
  const [liked, setLiked] = useState(false);
  return (
    <button
      aria-label="点赞"
      aria-pressed={liked}
      onClick={() => setLiked(!liked)}
      className={base + " " + (liked ? active : white)}
    >
      <motion.span
        key={String(liked)}
        className="relative"
        animate={{ rotate: liked ? [0, -18, 0] : 0, y: liked ? [0, -4, 0] : 0 }}
      >
        <ThumbsUp />
        {liked &&
          [-40, 0, 40].map((angle) => (
            <motion.i
              key={angle}
              className="absolute left-1/2 top-0 h-1 w-px bg-blue-600"
              style={{ rotate: angle, transformOrigin: "50% 12px" }}
              animate={{ y: [0, -9], opacity: [1, 0] }}
            />
          ))}
      </motion.span>
      <span className="overflow-hidden tabular-nums">
        <motion.span
          className="block"
          key={Number(liked)}
          initial={{ y: liked ? 16 : -16 }}
          animate={{ y: 0 }}
          transition={{ type: "spring" }}
        >
          {liked ? 43 : 42}
        </motion.span>
      </span>
    </button>
  );
}
