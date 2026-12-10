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
import React from "react";
import { cn } from "../../_shared/cn.js";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
const DEFAULT_DEPTH = 50;
const DEFAULT_OFFSET_Y = 36;
const DEFAULT_SCALE_STEP = 0.05;
const DEFAULT_VISIBLE_COUNT = 4;
const DEFAULT_PERSPECTIVE = 1400;
const WHEEL_THRESHOLD = 12;
const WHEEL_COOLDOWN_MS = 220;
const DRAG_THRESHOLD = 48;
const FORWARD = 1;
const BACKWARD = -1;
const EXIT_ENTER_TRANSITION = {
  duration: 0.25,
  ease: [0.23, 1, 0.32, 1],
};
const clampIndex = (value, max) => Math.min(Math.max(value, 0), max);
const toTransform = (y, z, scale) =>
  `translateY(${y}px) translateZ(${z}px) scale(${scale})`;
function TimeMachineStack({
  className,
  depth = DEFAULT_DEPTH,
  index,
  items,
  offsetY = DEFAULT_OFFSET_Y,
  onIndexChange,
  perspective = DEFAULT_PERSPECTIVE,
  scaleStep = DEFAULT_SCALE_STEP,
  visibleCount = DEFAULT_VISIBLE_COUNT,
}) {
  const shouldReduceMotion = useReducedMotion();
  const listboxId = useId();
  const lastIndex = Math.max(items.length - 1, 0);
  const isControlled = index !== void 0;
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = clampIndex(
    isControlled ? index : internalIndex,
    lastIndex,
  );
  const containerRef = useRef(null);
  const wheelLockRef = useRef(false);
  const dragOriginRef = useRef(null);
  const previousIndexRef = useRef(currentIndex);
  const directionRef = useRef(FORWARD);
  if (previousIndexRef.current !== currentIndex) {
    directionRef.current =
      currentIndex > previousIndexRef.current ? FORWARD : BACKWARD;
    previousIndexRef.current = currentIndex;
  }
  const direction = directionRef.current;
  const goTo = useCallback(
    (next) => {
      const clamped = clampIndex(next, lastIndex);
      if (clamped === currentIndex) {
        return;
      }
      if (!isControlled) {
        setInternalIndex(clamped);
      }
      onIndexChange?.(clamped);
    },
    [currentIndex, isControlled, lastIndex, onIndexChange],
  );
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const handleNativeWheel = (event) => {
      if (Math.abs(event.deltaY) < WHEEL_THRESHOLD || wheelLockRef.current) {
        return;
      }
      const next = currentIndex + (event.deltaY > 0 ? FORWARD : BACKWARD);
      if (next < 0 || next > lastIndex) {
        return;
      }
      event.preventDefault();
      wheelLockRef.current = true;
      goTo(next);
      setTimeout(() => {
        wheelLockRef.current = false;
      }, WHEEL_COOLDOWN_MS);
    };
    container.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleNativeWheel);
  }, [currentIndex, goTo, lastIndex]);
  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        goTo(currentIndex + FORWARD);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        goTo(currentIndex + BACKWARD);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(lastIndex);
      }
    },
    [currentIndex, goTo, lastIndex],
  );
  const handlePointerDown = useCallback((event) => {
    dragOriginRef.current = event.clientY;
  }, []);
  const handlePointerUp = useCallback(
    (event) => {
      const origin = dragOriginRef.current;
      dragOriginRef.current = null;
      if (origin === null) {
        return;
      }
      const delta = origin - event.clientY;
      if (Math.abs(delta) < DRAG_THRESHOLD) {
        return;
      }
      goTo(currentIndex + (delta > 0 ? FORWARD : BACKWARD));
    },
    [currentIndex, goTo],
  );
  const handlePointerCancel = useCallback(() => {
    dragOriginRef.current = null;
  }, []);
  const getPanelState = useCallback(
    (pos) => {
      if (shouldReduceMotion) {
        return { opacity: pos === 0 ? 1 : 0, transform: toTransform(0, 0, 1) };
      }
      if (pos < 0) {
        return {
          opacity: 0,
          transform: toTransform(offsetY * 2, depth * 2, 1 + scaleStep * 2),
        };
      }
      return {
        opacity: pos >= visibleCount ? 0 : 1,
        transform: toTransform(
          -pos * offsetY,
          -pos * depth,
          1 - pos * scaleStep,
        ),
      };
    },
    [depth, offsetY, scaleStep, shouldReduceMotion, visibleCount],
  );
  const visibleItems = items
    .slice(currentIndex, currentIndex + visibleCount)
    .map((item, pos) => ({ item, pos }));
  const frontItem = visibleItems[0]?.item;
  const reservedTop = shouldReduceMotion
    ? 0
    : Math.max(visibleCount - 1, 0) * offsetY;
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { bounce: 0.1, duration: 0.25, type: "spring" };
  const exitState =
    direction === FORWARD ? getPanelState(-1) : getPanelState(visibleCount);
  return (
    // `w-full` is load-bearing: every panel is absolutely positioned, so the
    // stack has no intrinsic width. Inside any shrink-to-fit parent (the docs
    // preview centres its children) it would otherwise collapse to 0px wide.
    <div className={cn("flex w-full flex-col items-center gap-4", className)}>
      <div
        aria-activedescendant={
          frontItem ? `${listboxId}-${frontItem.id}` : void 0
        }
        aria-label="Time machine stack"
        className="relative min-h-[150px] w-full flex-1 touch-none select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        id={listboxId}
        onKeyDown={handleKeyDown}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        ref={containerRef}
        role="listbox"
        style={{
          perspective: shouldReduceMotion ? void 0 : perspective,
          touchAction: "none",
        }}
        tabIndex={0}
      >
        <AnimatePresence initial={false}>
          {visibleItems
            .slice()
            .reverse()
            .map(({ item, pos }) => {
              const state = getPanelState(pos);
              const isFront = pos === 0;
              return (
                <motion.div
                  animate={{
                    opacity: state.opacity,
                    transform: state.transform,
                  }}
                  aria-selected={isFront}
                  className="absolute inset-x-0 bottom-0 overflow-hidden rounded-2xl border border-foreground/10 bg-background shadow-[0_18px_45px_-20px_rgba(0,0,0,0.45)]"
                  exit={{
                    opacity: 0,
                    transform: exitState.transform,
                    transition: shouldReduceMotion
                      ? { duration: 0 }
                      : EXIT_ENTER_TRANSITION,
                  }}
                  id={`${listboxId}-${item.id}`}
                  initial={
                    direction === FORWARD
                      ? getPanelState(visibleCount)
                      : getPanelState(-1)
                  }
                  key={item.id}
                  role="option"
                  style={{ top: reservedTop, zIndex: visibleCount - pos }}
                  transition={transition}
                >
                  {item.content}
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>
      <div aria-live="polite" className="sr-only">
        {frontItem ? `Item ${currentIndex + 1} of ${items.length}` : "No items"}
      </div>
    </div>
  );
}
function Demo() {
  const [i, set] = React.useState(0);
  return (
    <section className="grid w-64 gap-2">
      <TimeMachineStack
        offsetY={18}
        index={i}
        onIndexChange={set}
        items={[
          "今天",
          "昨天",
          "周一",
          "上周",
        ].map((label, j) => ({
          id: label,
          content: (
            <div
              style={{
                background: ["#e1edff", "#dadcf8", "#d3eafa", "#e5e2fd"][j],
              }}
              className="grid h-24 content-center gap-1 px-6"
            >
              <small>时间快照</small>
              <strong>{label} · 18:30</strong>
            </div>
          ),
        }))}
      />
      <nav className="flex justify-center gap-4">
        <button disabled={!i} onClick={() => set(i - 1)}>
          上一张
        </button>
        <span>{i + 1} / 4</span>
        <button disabled={i === 3} onClick={() => set(i + 1)}>
          下一张
        </button>
      </nav>
    </section>
  );
}
export { Demo as default };
