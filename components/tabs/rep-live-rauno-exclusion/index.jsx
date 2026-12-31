import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./style.css";

const sections = ["All Posts", "Engineering", "Community", "Press", "Changelog"];

export default function ExclusionTabs({ options = sections, initial = 2, onChange }) {
  const group = useId();
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(Math.min(initial, options.length - 1));
  return (
    <div className="exclusion-tabs" role="radiogroup" aria-label="Post category">
      {options.map((title, index) => (
        <label key={title}>
          <input
            type="radio"
            name={group}
            value={title}
            checked={current === index}
            onChange={() => {
              setCurrent(index);
              onChange?.(title);
            }}
          />
          {title}
          {current === index && (
            <motion.span
              aria-hidden="true"
              layoutId={group}
              transition={
                reduced ? { duration: 0 } : { type: "spring", stiffness: 172, damping: 22, mass: 1 }
              }
              style={{ borderRadius: 9999 }}
            />
          )}
        </label>
      ))}
    </div>
  );
}
