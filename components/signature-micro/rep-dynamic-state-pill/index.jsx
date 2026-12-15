import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, LoaderCircle, Check, X } from "lucide-react";
import "./styles.css";
const states = [
  ["Idle", ArrowUp, "#24262c"],
  ["Processing", LoaderCircle, "#3569ec"],
  ["Done", Check, "#06865b"],
  ["Failed", X, "#d93646"],
];
export default function DynamicPill() {
  const [index, select] = useState(0),
    reduce = useReducedMotion();
  const [name, Icon, color] = states[index];
  const spring = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 490, damping: 35 };
  return (
    <section className="dsp">
      <motion.button
        className="pill"
        aria-label={name}
        aria-live="polite"
        initial={false}
        animate={{ backgroundColor: color, width: [106, 172, 120, 129][index] }}
        transition={spring}
        whileTap={reduce ? {} : { scale: 0.95 }}
        onClick={() => select((i) => (i + 1) % 4)}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={name}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ ...spring, opacity: { duration: reduce ? 0 : 0.12 } }}
          >
            <motion.i
              animate={index === 1 && !reduce ? { rotate: 360 } : { rotate: 0 }}
              transition={
                index === 1 && !reduce
                  ? { duration: 0.85, repeat: Infinity, ease: "linear" }
                  : { duration: 0 }
              }
            >
              <Icon size={19} strokeWidth={2.8} />
            </motion.i>
            {name}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <div role="group" aria-label="Choose status">
        {states.map(([label], i) => (
          <button
            key={label}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            {index === i && <motion.b layoutId="status" transition={spring} />}
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
