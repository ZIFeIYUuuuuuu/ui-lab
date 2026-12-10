import React, { useRef, useState } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--gm-muted)";

export default function SlidetoConfirmPill() {
  const [done, setDone] = useState(false),
    drag = useRef(null),
    x = useSpring(0, { stiffness: 430, damping: 34 });
  const opacity = useTransform(x, [0, 162], [0, 1]);
  function offset(e) {
    return Math.max(
      0,
      Math.min(
        162,
        e.clientX - e.currentTarget.getBoundingClientRect().left - 27,
      ),
    );
  }
  function finish(value) {
    setDone(value);
    x.set(value ? 162 : 0);
  }
  return (
    <button
      className={
        pill +
        " h-[54px] w-[216px] touch-none select-none overflow-hidden border border-(--gm-border) bg-white text-(--gm-tonal-ink)"
      }
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        drag.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!done && drag.current !== null) x.jump(offset(e));
      }}
      onPointerUp={(e) => {
        if (drag.current === null) return;
        finish(
          !done && (offset(e) > 150 || Math.abs(e.clientX - drag.current) < 4),
        );
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
        finish(done);
      }}
      onClick={(e) => {
        if (e.detail === 0) finish(!done);
      }}
    >
      <motion.span
        className="absolute inset-0 bg-(--gm-container)"
        style={{ opacity }}
      />
      <span className={"relative " + (done ? "pr-7" : "pl-9")}>
        {done ? "已确认 · 复位" : "滑动以确认"}
      </span>
      <motion.span
        style={{ x }}
        className="absolute left-[4px] grid size-11 place-items-center rounded-full bg-(--gm-primary) hover:bg-(--gm-primary-hover) text-white"
      >
        {done ? <Check /> : <ArrowRight />}
      </motion.span>
    </button>
  );
}
