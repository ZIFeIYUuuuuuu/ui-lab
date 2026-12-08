import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
const items = ["概览", "项目", "收藏", "归档"];
export default function AnimatedHoverTabs() {
  const id = useId(),
    reduce = useReducedMotion(),
    [selected, select] = useState(0),
    [hover, setHover] = useState(null),
    [focus, setFocus] = useState(null);
  return (
    <nav
      className="hover-nav"
      aria-label="工作区"
      onMouseLeave={() => setHover(null)}
    >
      {items.map((name, i) => (
        <button
          key={name}
          aria-current={selected === i ? "page" : undefined}
          onFocus={() => setFocus(i)}
          onBlur={() => setFocus(null)}
          onMouseEnter={() => setHover(i)}
          onClick={() => select(i)}
        >
          {(hover ?? focus ?? selected) === i && (
            <motion.span
              aria-hidden
              layoutId={id}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 440, damping: 36 }
              }
            />
          )}
          <b>{name}</b>
        </button>
      ))}
    </nav>
  );
}
