import React, { useState, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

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

export default function SpringTagComposer() {
  const [value, setValue] = useState("");
  const change = (e) => setValue(e.target.value);
  const [tags, setTags] = useState([]);
  const rail = useRef(null);
  useLayoutEffect(() => {
    rail.current.scrollLeft = rail.current.scrollWidth;
  }, [tags]);
  function press(e) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    const word = value.trim();
    if (e.key === "Enter" && word) {
      if (!tags.includes(word)) setTags([...tags, word]);
      setValue("");
    }
    if (e.key === "Backspace" && !value) setTags(tags.slice(0, -1));
  }
  return (
    <div className={frame}>
      <div
        ref={rail}
        className="flex min-w-0 items-center gap-1 overflow-x-auto"
      >
        <AnimatePresence>
          {tags.map((tag) => (
            <motion.button
              key={tag}
              {...pop}
              className="flex shrink-0 items-center gap-1 rounded-full bg-[#e8f0fe] px-3 py-1 text-sm text-[#041e49]"
              aria-label={"移除 " + tag}
              onClick={() => setTags(tags.filter((t) => t !== tag))}
            >
              <span className="max-w-28 truncate">{tag}</span>
              <X size={13} />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <input
        className={field}
        style={{ minWidth: 85 }}
        aria-label="添加标签"
        placeholder="输入标签 ↵"
        value={value}
        onChange={change}
        onKeyDown={press}
      />
    </div>
  );
}
