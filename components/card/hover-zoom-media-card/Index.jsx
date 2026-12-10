import React, { useState } from "react";
import { motion } from "motion/react";
import { Bookmark } from "lucide-react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
function Art({ wire = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 132"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      style={{ background: wire ? "white" : "#e8f0fe" }}
      stroke={wire ? "#9aa0a6" : "none"}
    >
      <circle cx="235" cy="32" r="18" fill={wire ? "none" : "white"} />
      <path
        d="M-10 105Q48 25 107 76T224 64T340 88V140H-10Z"
        fill={wire ? "none" : "#a9c7f6"}
      />
      <path
        d="M-12 124Q67 61 141 97T335 63V140H-12Z"
        fill={wire ? "none" : "#1a73e8"}
      />
    </svg>
  );
}
export default function HoverZoomMediaCard() {
  const [value, setValue] = useState(false);
  return (
    <motion.button
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      aria-pressed={!!value}
      onClick={() => setValue(!value)}
      className={surface + " w-72 overflow-hidden"}
    >
      <div className="relative h-28 overflow-hidden">
        <motion.div
          variants={{ hover: { scale: 1.06 }, rest: { scale: 1 } }}
          className="h-full"
        >
          <Art />
        </motion.div>
        <motion.span
          variants={{
            hover: { opacity: 1, y: 0 },
            rest: { opacity: value ? 1 : 0, y: value ? 0 : -4 },
          }}
          className="absolute top-3 right-3 rounded-full bg-[#e8f0fe] p-2"
        >
          <Bookmark size={15} fill={value ? "#1a73e8" : "none"} />
        </motion.span>
      </div>
      <h2 className="px-5 pt-3 text-lg">海岸线研究</h2>
      <p className="px-5 pb-4 text-xs text-gray-600">
        {value ? "已收藏" : "几何风景系列 · 收藏作品"}
      </p>
    </motion.button>
  );
}
