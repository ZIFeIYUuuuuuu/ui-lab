import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { Zap, Moon, RefreshCw, TriangleAlert } from "lucide-react";
const spring = { type: "spring", stiffness: 320, damping: 24 };
const states = [
  ["Idle", Moon, "#b7bbc5"],
  ["Syncing", RefreshCw, "#82baff"],
  ["Live", Zap, "#79ecae"],
  ["Alert", TriangleAlert, "#ff876e"],
];
export default function Index() {
  const [n, set] = useState(0),
    reduce = useReducedMotion(),
    [label, Icon, color] = states[n];
  return (
    <motion.button
      className="status-beacon flex items-center justify-center"
      onClick={() => set((n + 1) % 4)}
      animate={{
        width: [134, 184, 142, 154][n],
        color,
        backgroundColor: color + "15",
        borderColor: color + "50",
      }}
      transition={reduce ? { duration: 0 } : spring}
      aria-live="polite"
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          className="flex items-center gap-3"
          key={n}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <Icon size={21} className={label} />
          {label}
          <i />
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
