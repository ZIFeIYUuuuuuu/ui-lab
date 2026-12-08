import React, { useState, useId, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./styles.css";
export default function MorphingPopover({ onSubmit }) {
  const id = useId(),
    trigger = useRef(null),
    reduce = useReducedMotion();
  const [open, setOpen] = useState(false),
    [draft, write] = useState(""),
    [sent, mark] = useState(false);
  const shared = {
    layoutId: id,
    transition: reduce
      ? { duration: 0 }
      : { type: "spring", stiffness: 400, damping: 34 },
    style: { borderRadius: 18 },
  };
  function close() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return open ? (
    <motion.form
      {...shared}
      className="mp-form"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim()) return;
        onSubmit?.(draft.trim());
        write("");
        mark(true);
        close();
      }}
    >
      <label htmlFor={id}>快速反馈</label>
      <textarea
        id={id}
        autoFocus
        placeholder="写下你的批注…"
        value={draft}
        onChange={(e) => write(e.target.value)}
      />
      <footer>
        <button type="button" onClick={close}>
          取消
        </button>
        <button disabled={!draft.trim()}>提交 ↗</button>
      </footer>
    </motion.form>
  ) : (
    <motion.button
      {...shared}
      className="mp-trigger"
      ref={trigger}
      onClick={() => setOpen(true)}
    >
      <span>＋</span> {sent ? "继续添加批注" : "添加批注"}
    </motion.button>
  );
}
