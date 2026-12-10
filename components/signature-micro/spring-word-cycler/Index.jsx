import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function SpringWordCycler() {
  const words = ["灵感", "新可能", "下一件作品"];
  const [index, setIndex] = useState(0);
  const next = () => setIndex((i) => (i + 1) % words.length);
  React.useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, []);
  return (
    <button
      onClick={next}
      aria-label={"切换关键词，当前" + words[index]}
      className="flex items-center gap-2 text-2xl font-light"
    >
      让
      <motion.span
        layout
        className="relative inline-flex overflow-hidden rounded-lg bg-[#e8f0fe] px-3 py-1 text-[#1a73e8]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={index}
            initial={{ y: "90%" }}
            animate={{ y: 0 }}
            exit={{ y: "-120%" }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="whitespace-nowrap"
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </motion.span>
      发生
    </button>
  );
}
