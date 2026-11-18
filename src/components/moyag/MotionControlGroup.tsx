"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Highlight = { x: number; y: number; width: number; height: number; radius: number; jump: boolean };

/** One hover surface per related control group. Menus keep their own boundary. */
export function MotionControlGroup({ children, className, enabled = true, ...props }: ComponentProps<"div"> & { children: ReactNode; enabled?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [target, setTarget] = useState<Highlight | null>(null);
  const follow = (element: EventTarget | null) => {
    const group = root.current;
    if (!enabled || !group) return;
    const button = element instanceof Element ? element.closest("button") : null;
    if (!button || button.matches(':disabled, [aria-disabled="true"], [aria-expanded="true"], [data-state="open"]')
      || button.closest('[role="menu"], [role="listbox"]') || button.closest("[data-motion-controls]") !== group) {
      setTarget(null);
      return;
    }
    const bounds = group.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    const width = button.offsetWidth;
    const height = button.offsetHeight;
    const x = rect.left + (rect.width - width) / 2 - bounds.left - group.clientLeft + group.scrollLeft;
    const y = rect.top + (rect.height - height) / 2 - bounds.top - group.clientTop + group.scrollTop;
    const radius = Math.min(parseFloat(getComputedStyle(button).borderRadius) || 0, width / 2, height / 2);
    setTarget((previous) => {
      if (previous && previous.x === x && previous.y === y && previous.width === width && previous.height === height && previous.radius === radius) return previous;
      // Across rows, an in-between position can look like a second hovered button.
      return { x, y, width, height, radius, jump: !previous || Math.abs(y + height / 2 - previous.y - previous.height / 2) > 2 };
    });
  };

  return <div {...props} ref={root} data-motion-controls={enabled || undefined} className={className}
    onPointerOver={(event) => { if (event.pointerType !== "touch") follow(event.target); }}
    onPointerLeave={(event) => {
      const focused = event.currentTarget.querySelector("button:focus-visible");
      follow(focused);
    }}
    onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) follow(event.target); }}
    onBlurCapture={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) follow(event.currentTarget.querySelector("button:hover"));
    }}>
    {enabled && target && <motion.span aria-hidden="true" data-control-highlight className="pointer-events-none absolute left-0 top-0"
      initial={false} animate={{ x: target.x, y: target.y, width: target.width, height: target.height, borderRadius: target.radius }}
      transition={reduced || target.jump ? { duration: 0 } : { duration: 0.1, ease: "easeOut" }} />}
    {children}
  </div>;
}
