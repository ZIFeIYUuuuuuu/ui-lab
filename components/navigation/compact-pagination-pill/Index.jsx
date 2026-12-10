import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

function Control() {
  const [page, setPage] = useState(1);
  return (
    <nav
      aria-label="分页"
      className="flex items-center rounded-full border border-[#dadce0] bg-white p-1.5 text-sm text-[#202124]"
    >
      <button
        aria-label="上一页"
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
        className="size-9 disabled:opacity-30"
      >
        ‹
      </button>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          aria-current={page === n ? "page" : undefined}
          className="relative size-9"
          onClick={() => setPage(n)}
        >
          {page === n && (
            <motion.span
              layoutId="page"
              className="absolute inset-0 rounded-full bg-[#d3e3fd]"
            />
          )}
          <span className="relative">{n}</span>
        </button>
      ))}
      <button
        aria-label="下一页"
        disabled={page === 5}
        onClick={() => setPage(page + 1)}
        className="size-9 disabled:opacity-30"
      >
        ›
      </button>
    </nav>
  );
}
export default function CompactPaginationPill() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
