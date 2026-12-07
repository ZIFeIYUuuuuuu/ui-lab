import React, { useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export function AsyncButton({ save }) {
  const [state, setState] = useState("idle");
  const busy = useRef(false);
  const reduced = useReducedMotion();
  async function submit() {
    if (busy.current) return;
    busy.current = true;
    setState("saving");
    try {
      await save();
      setState("saved");
    } catch {
      setState("error");
    } finally {
      busy.current = false;
    }
  }
  const labels = {
    idle: "保存修改",
    saving: "正在保存…",
    saved: "保存成功",
    error: "保存失败 · 重试",
  };
  return (
    <motion.button
      type="button"
      className="primary async"
      layout={!reduced}
      aria-live="polite"
      aria-disabled={state === "saving"}
      data-state={state}
      onClick={submit}
      animate={{ x: state === "error" && !reduced ? [0, -4, 4, -2, 0] : 0 }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={state}
          layout={!reduced}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <i aria-hidden="true">
            {{ idle: "↑", saved: "✓", error: "!" }[state]}
          </i>
          {labels[state]}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
