import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, X } from "lucide-react";

const frame =
  "relative flex w-[min(360px,88vw)] min-h-[54px] items-center gap-2 rounded-3xl border border-[#dadce0] bg-white px-4 text-[#202124] focus-within:border-[#1a73e8]";
const field = "min-w-0 flex-1 bg-transparent outline-none";
const round =
  "grid size-8 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-[#1a73e8]";
const spring = { type: "spring", stiffness: 420, damping: 29 };
const pop = {
  initial: { scale: 0.84, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.84, opacity: 0 },
  transition: spring,
};

export default function ClearablePillSearch() {
  const [value, setValue] = useState("");
  const change = (e) => setValue(e.target.value);
  const ref = useRef(null);
  return (
    <div className={frame}>
      <Search size={19} color="#5f6368" />
      <input
        ref={ref}
        className={field}
        aria-label="搜索"
        placeholder="搜索内容"
        value={value}
        onChange={change}
      />
      <AnimatePresence>
        {value && (
          <motion.button
            aria-label="清空搜索"
            className={round}
            {...pop}
            onClick={() => {
              setValue("");
              ref.current.focus();
            }}
          >
            <X size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
