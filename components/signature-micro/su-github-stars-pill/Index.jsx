import React, { useState } from "react";
import { motion } from "motion/react";
import { GitFork, Star } from "lucide-react";
export default function Stars() {
  const [on, set] = useState(false);
  return (
    <div className="inline-flex items-center gap-3 rounded-full border bg-white border-slate-200 px-5 py-3 shadow-sm">
      <GitFork size={18} />
      ui-lab
      <button
        aria-label="Star ui-lab"
        aria-pressed={on}
        onClick={() => set(!on)}
        className="flex items-center gap-2 border-l border-slate-200 pl-3 font-mono"
      >
        <motion.span key={String(on)} animate={{ scale: [1, 1.35, 1] }}>
          <Star
            size={18}
            color={on ? "#c48218" : "currentColor"}
            fill={on ? "#ffd376" : "none"}
          />
        </motion.span>
        <motion.span
          key={on ? "exact" : "compact"}
          initial={{ y: 4, opacity: 0.2 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {on ? "4,201" : "4.2k"}
        </motion.span>
      </button>
    </div>
  );
}
