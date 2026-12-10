import React, { useEffect, useRef, useState } from "react";
import { motion, animate, useMotionValue } from "motion/react";
import { Trash2, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide shadow-[0_5px_15px_-6px_#4977ab66] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";

export default function HoldtoConfirmButton() {
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0),
    active = useRef(false),
    control = useRef(null);
  const deadline = useRef(null);
  useEffect(
    () => () => {
      clearTimeout(deadline.current);
      control.current?.stop();
    },
    [],
  );
  function start() {
    if (active.current || done) return;
    active.current = true;
    control.current?.stop();
    progress.set(0);
    control.current = animate(progress, 1, {
      duration: 0.9,
      ease: "linear",
    });
    deadline.current = setTimeout(() => {
      active.current = false;
      progress.jump(1);
      setDone(true);
    }, 900);
  }
  function cancel() {
    if (!active.current) return;
    clearTimeout(deadline.current);
    active.current = false;
    control.current?.stop();
    control.current = animate(progress, 0, {
      type: "spring",
      stiffness: 280,
      damping: 26,
    });
  }
  function reset() {
    setDone(false);
    progress.set(0);
  }
  const key = (e) => ["Enter", " "].includes(e.key);
  return (
    <motion.button
      className={
        pill +
        " touch-none select-none overflow-hidden border border-blue-200 bg-white px-7 py-4 text-[#0b57d0]"
      }
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (done) reset();
        else start();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onBlur={cancel}
      onKeyDown={(e) => {
        if (key(e)) {
          e.preventDefault();
          if (!e.repeat) {
            if (done) reset();
            else start();
          }
        }
      }}
      onKeyUp={(e) => {
        if (key(e)) {
          e.preventDefault();
          cancel();
        }
      }}
    >
      <motion.span
        className="absolute inset-0 origin-left bg-[#d3e3fd]"
        style={{ scaleX: progress }}
      />
      <span className="relative flex items-center gap-3">
        {done ? <Check /> : <Trash2 />}
        {done ? "已确认 · 重置" : "长按确认删除"}
      </span>
    </motion.button>
  );
}
