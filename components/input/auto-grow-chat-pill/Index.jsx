import React, { useState, useLayoutEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";

const frame =
  "relative flex w-[min(360px,88vw)] min-h-[54px] items-center gap-2 rounded-3xl border border-[#dadce0] bg-white px-4 text-[#202124] focus-within:border-[#1a73e8]";
const field = "min-w-0 flex-1 bg-transparent outline-none";
const round =
  "grid size-8 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-[#1a73e8]";
const spring = { type: "spring", stiffness: 420, damping: 29 };

export default function AutoGrowChatPill() {
  const [value, setValue] = useState("");
  const change = (e) => setValue(e.target.value);
  const ref = useRef(null);
  const [height, resize] = useState(24);
  const [sent, receipt] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    el.style.height = "0px";
    const next = Math.min(108, el.scrollHeight);
    el.style.height = next + "px";
    resize(next);
  }, [value]);
  return (
    <motion.div
      className={frame}
      animate={{ height: height + 28 }}
      transition={spring}
    >
      <textarea
        rows={1}
        ref={ref}
        className={field + " resize-none leading-6"}
        aria-label="消息"
        placeholder="输入消息…"
        value={value}
        onChange={(e) => {
          change(e);
          receipt(false);
        }}
      />
      <button
        aria-label="发送"
        disabled={!value.trim()}
        className={round + " disabled:bg-gray-100 disabled:text-gray-400"}
        onClick={() => {
          setValue("");
          receipt(true);
          ref.current.focus();
        }}
      >
        <ArrowUp size={18} />
      </button>
      <span
        role="status"
        className="absolute top-full right-4 mt-2 text-xs text-[#1a73e8]"
      >
        {sent ? "已发送" : ""}
      </span>
    </motion.div>
  );
}
