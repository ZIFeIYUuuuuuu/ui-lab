import React, { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import "./style.css";

function Example() {
  const reduce = useReducedMotion();
  const [over, set] = useState(false),
    [chosen, choose] = useState(false);
  const active = over && !reduce;
  return (
    <motion.article
      animate={{ scale: active ? 1.06 : 1 }}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
    >
      <motion.i
        animate={{
          scale: active ? 1.42 : 1,
          rotate: active ? 75 : 12,
          borderRadius: active ? "50%" : "24%",
        }}
        transition={{ type: "spring", stiffness: 235, damping: 10 }}
      />
      <small>PRO PLAN</small>
      <h2>$29</h2>per month
      <p>
        Unlimited projects
        <br />
        Priority support
        <br />
        Team sharing
      </p>
      <button aria-pressed={chosen} onClick={() => choose(!chosen)}>
        {chosen ? "Selected ✓" : "Get started ↗"}
      </button>
    </motion.article>
  );
}
export default function Demo() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: "spring", stiffness: 340, damping: 27 }}
    >
      <main className="r-squishy-pricing">
        <Example />
      </main>
    </MotionConfig>
  );
}
