import React, { useState } from "react";
import { motion } from "motion/react";

const frame =
  "relative flex w-[min(360px,88vw)] min-h-[54px] items-center gap-2 rounded-xl border border-[#dadce0] bg-white px-4 text-[#202124] focus-within:border-[#1a73e8]";
const field = "min-w-0 flex-1 bg-transparent outline-none";
const spring = { type: "spring", stiffness: 420, damping: 29 };

export default function SpringFloatLabelInput() {
  const [value, setValue] = useState("");
  const change = (e) => setValue(e.target.value);
  const [focused, focus] = useState(false);
  const lifted = focused || Boolean(value);
  return (
    <label
      className={frame}
      style={{ borderColor: focused ? "#1a73e8" : undefined }}
    >
      <motion.span
        className="pointer-events-none absolute left-4 bg-white px-1"
        style={{ transformOrigin: "left center" }}
        animate={{
          y: lifted ? -26 : 0,
          scale: lifted ? 0.8 : 1,
          color: lifted ? "#1a73e8" : "#5f6368",
        }}
        transition={spring}
      >
        项目名称
      </motion.span>
      <input
        aria-label="项目名称"
        className={field}
        value={value}
        onChange={change}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
      />
    </label>
  );
}
