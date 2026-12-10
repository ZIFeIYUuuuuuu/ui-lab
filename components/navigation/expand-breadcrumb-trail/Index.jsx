import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";

function Control() {
  const path = ["空间", "团队", "设计", "组件", "导航"];
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState(4);
  return (
    <motion.nav
      layout
      aria-label="路径"
      className="flex items-center rounded-full border border-[#dadce0] bg-white p-1.5 text-sm text-[#202124]"
    >
      {(expanded ? [0, 1, 2, 3, 4] : [0, -1, 4]).map((i, index) => (
        <motion.div layout key={i} className="flex items-center">
          {index > 0 && <span className="text-gray-400">/</span>}
          {i === -1 ? (
            <button
              aria-label="展开路径"
              className="mx-1 rounded-full bg-[#e8f0fe] px-3"
              onClick={() => setExpanded(true)}
            >
              ···
            </button>
          ) : (
            <button
              aria-current={current === i ? "location" : undefined}
              className="rounded-full px-3 py-2 aria-[current]:bg-[#d3e3fd]"
              onClick={() => setCurrent(i)}
            >
              {path[i]}
            </button>
          )}
        </motion.div>
      ))}
    </motion.nav>
  );
}
export default function ExpandBreadcrumbTrail() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 380, damping: 31 }}
    >
      <Control />
    </MotionConfig>
  );
}
