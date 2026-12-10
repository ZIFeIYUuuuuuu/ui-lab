import React, { useState } from "react";
import { motion } from "motion/react";

const base =
  "inline-flex items-center justify-center gap-3 rounded-full px-5 py-3 font-normal cursor-pointer";
const active = "bg-[#d3e3fd] text-[#041e49]";
const white = "border border-[#dadce0] bg-white text-[#202124]";
const blue = "bg-[#1a73e8] text-white hover:bg-[#1765cc]";

export default function SoftRecessedButton() {
  const [choice, setChoice] = useState("");
  return (
    <div className="relative flex gap-2 rounded-3xl bg-[#f0f4f9] p-3">
      {["取消", "确认"].map((label) => (
        <motion.button
          key={label}
          onClick={() => setChoice(label)}
          whileTap={{ scale: 0.96, boxShadow: "inset 0 2px 4px #20212424" }}
          className={
            base +
            " focus-visible:ring-2 focus-visible:ring-blue-600 " +
            (label === "确认" ? active : white)
          }
        >
          {label}
        </motion.button>
      ))}
      <small
        aria-live="polite"
        className="absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap text-gray-600"
      >
        {choice && "已" + choice}
      </small>
    </div>
  );
}
