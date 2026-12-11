import React from "react";
/*
MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { cn } from "../../_shared/cn.js";
import { Power } from "lucide-react";
import {
  motion,
  useAnimation,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { useRef, useState } from "react";
const SLIDE_THRESHOLD = 160;
const SLIDE_MAX_DISTANCE = 168;
const PERCENTAGE_MULTIPLIER = 100;
function PowerOffSlide({
  onPowerOff,
  label = "滑动来关机",
  className = "",
  duration = 2e3,
  disabled = false,
}) {
  const [isPoweringOff, setIsPoweringOff] = useState(false);
  const x = useMotionValue(0);
  const controls = useAnimation();
  const constraintsRef = useRef(null);
  const textRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  useAnimationFrame((t) => {
    if (shouldReduceMotion) {
      return;
    }
    const animDuration = duration;
    const progress = (t % animDuration) / animDuration;
    if (textRef.current) {
      textRef.current.style.setProperty(
        "--x",
        `${(1 - progress) * PERCENTAGE_MULTIPLIER}%`,
      );
    }
  });
  const completing = useRef(false);
  async function complete() {
    if (disabled || completing.current) return;
    completing.current = true;
    await controls.start({ x: SLIDE_MAX_DISTANCE });
    setIsPoweringOff(true);
    onPowerOff?.();
  }
  function handleDragEnd() {
    if (disabled || completing.current) return;
    if (x.get() >= SLIDE_THRESHOLD) complete();
    else controls.start({ x: 0 });
  }
  function handleKeyDown(event) {
    if (disabled || completing.current) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = x.get() + 24;
      if (next >= SLIDE_THRESHOLD) complete();
      else x.set(next);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      complete();
    }
  }
  return (
    <div className={cn("flex h-auto items-center justify-center", className)}>
      <div className="w-56">
        {isPoweringOff ? (
          <div className="text-center text-foreground">
            <p className="mb-2 font-light text-xl">正在关机…</p>
            <button
              autoFocus
              onClick={() => {
                completing.current = false;
                x.set(0);
                setIsPoweringOff(false);
              }}
            >
              复位
            </button>
          </div>
        ) : (
          <div
            className="relative h-14 overflow-hidden rounded-full border bg-slate-200"
            ref={constraintsRef}
          >
            <div className="absolute inset-0 left-8 z-0 flex items-center justify-center overflow-hidden">
              <div className="loading-shimmer relative w-full select-none text-center font-normal text-foreground text-md">
                {label}
              </div>
            </div>
            <motion.div
              role="button"
              aria-label={label}
              onKeyDown={handleKeyDown}
              animate={controls}
              aria-disabled={disabled}
              className={cn(
                "absolute top-1 left-1 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md",
                disabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-grab active:cursor-grabbing",
              )}
              drag={disabled ? false : "x"}
              dragConstraints={{ left: 0, right: SLIDE_MAX_DISTANCE }}
              dragElastic={0}
              dragMomentum={false}
              onDragEnd={handleDragEnd}
              style={{ x }}
              tabIndex={disabled ? -1 : 0}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.25, type: "spring" }
              }
            >
              <Power className="text-red-500" size={32} />
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
function Demo() {
  return <PowerOffSlide />;
}
export { Demo as default };
