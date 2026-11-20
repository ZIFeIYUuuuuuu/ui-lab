"use client";

import { Plug } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function ConnectionDiagram() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="connect-diagram" aria-hidden="true">
      <motion.div
        className="diagram-stack"
        initial={reducedMotion ? false : { scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.2, 0.75, 0.25, 1] }}
      >
        <div className="diagram-frame diagram-frame-back" />
        <div className="diagram-frame diagram-frame-middle" />
        <div className="diagram-frame diagram-frame-front"><Plug size={33} strokeWidth={1.35} /></div>
      </motion.div>
    </div>
  );
}
