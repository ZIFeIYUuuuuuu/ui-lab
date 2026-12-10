import React, { useState } from "react";
import { motion } from "motion/react";

export default function Demo() {
  const [active, setActive] = useState(0);
  return (
    <div
      role="group"
      aria-label="视图模式"
      className="flex rounded-full border border-neutral-300 bg-gradient-to-b from-white to-neutral-200 p-1 shadow-sm"
    >
      {["列表", "网格", "时间线"].map((name, i) => (
        <button
          key={name}
          aria-pressed={active === i}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              const next = (i + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
              e.currentTarget.parentElement.children[next].focus();
              setActive(next);
            }
          }}
          onClick={() => setActive(i)}
          className="relative rounded-full px-5 py-2 text-sm"
        >
          {active === i && (
            <motion.span
              layoutId="active-well"
              className="absolute inset-0 rounded-full bg-gradient-to-b from-neutral-700 to-neutral-900 shadow-inner"
            />
          )}
          <span
            className={
              "relative " + (active === i ? "text-white" : "text-neutral-600")
            }
          >
            {name}
          </span>
        </button>
      ))}
    </div>
  );
}
