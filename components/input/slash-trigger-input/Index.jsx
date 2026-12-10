import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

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

export default function SlashTriggerInput() {
  const [value, setValue] = useState("");
  const change = (e) => setValue(e.target.value);
  const [open, show] = useState(false);
  const ref = useRef(null);
  return (
    <div
      className={frame}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            {...pop}
            className="absolute bottom-full left-0 mb-2 flex gap-1 rounded-2xl border border-[#dadce0] bg-white p-2"
          >
            {["总结", "翻译", "润色"].map((command) => (
              <button
                key={command}
                className="rounded-xl px-3 py-1 text-sm hover:bg-[#e8f0fe]"
                onClick={() => {
                  setValue(value.replace(/\/$/, "") + command + "：");
                  show(false);
                  ref.current.focus();
                }}
              >
                {command}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <input
        ref={ref}
        className={field}
        aria-label="指令输入"
        placeholder="输入内容或指令"
        value={value}
        onChange={(e) => {
          change(e);
          show(e.target.value.endsWith("/"));
        }}
      />
      <button
        aria-label="快捷指令"
        className={round}
        onClick={() => show(!open)}
      >
        /
      </button>
    </div>
  );
}
