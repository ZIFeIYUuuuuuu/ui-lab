import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./style.css";

const sections = ["Home", "Projects", "Deployments", "Members", "Settings"];

export default function FlashlightTabs({ options = sections, initial = 2, onChange }) {
  const group = useId();
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(Math.min(initial, options.length - 1));
  return (
    <div className="flashlight-shell">
      <div className="flashlight-tabs" role="radiogroup" aria-label="Workspace section">
        {options.map((option, index) => (
          <label key={option}>
            <input
              type="radio"
              name={group}
              checked={selected === index}
              onChange={() => {
                setSelected(index);
                onChange?.(option);
              }}
            />
            {selected === index && (
              <>
                <motion.span
                  aria-hidden="true"
                  layoutId={group + "-light"}
                  className="flashlight-beam"
                  transition={
                    reduced ? { duration: 0 } : { type: "spring", stiffness: 126, damping: 22 }
                  }
                />
                <motion.span
                  aria-hidden="true"
                  layoutId={group + "-glass"}
                  className="flashlight-glass"
                  style={{ borderRadius: 500 }}
                  transition={
                    reduced ? { duration: 0 } : { type: "spring", stiffness: 185, damping: 25 }
                  }
                />
              </>
            )}
            <span className="flashlight-name">{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
