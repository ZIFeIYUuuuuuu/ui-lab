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
const cn = (...classes) => classes.filter(Boolean).join(" ");
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
const DEFAULT_RADIUS = 160;
const DEFAULT_AUTO_ROTATE_SPEED = 12;
const ITEM_SIZE = 60;
const ROTATE_SENSITIVITY = 0.6;
const VELOCITY_SMOOTHING = 0.35;
const MOMENTUM_FRICTION = 0.94;
const MOMENTUM_EPSILON = 0.02;
const SNAP_DURATION = 250;
const STEP_DURATION = 250;
const DRAG_MOVE_THRESHOLD = 4;
const normalizeAngle = (angle) => {
  const wrapped = angle % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
};
const shortestDelta = (from, to) => {
  const diff = normalizeAngle(to - from);
  return diff > 180 ? diff - 360 : diff;
};
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function OrbitalImageWheel({
  activeId,
  autoRotate = false,
  autoRotateSpeed = DEFAULT_AUTO_ROTATE_SPEED,
  className,
  faceOutward = false,
  items,
  onRotationChange,
  radius = DEFAULT_RADIUS,
  rotation,
  snap = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isControlled = rotation !== void 0;
  const [internalRotation, setInternalRotation] = useState(0);
  const currentRotation = isControlled ? rotation : internalRotation;
  const rotationRef = useRef(currentRotation);
  rotationRef.current = currentRotation;
  const velocityRef = useRef(0);
  const activeFrameRef = useRef(null);
  const dragRef = useRef(null);
  const justDraggedRef = useRef(false);
  const [isHoverDevice, setIsHoverDevice] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const pauseReasonsRef = useRef({ focus: false, hidden: false, hover: false });
  const itemAngle = items.length > 0 ? 360 / items.length : 0;
  const commitRotation = useCallback(
    (next) => {
      const normalized = normalizeAngle(next);
      if (!isControlled) {
        setInternalRotation(normalized);
      }
      onRotationChange?.(normalized);
    },
    [isControlled, onRotationChange],
  );
  const cancelActiveFrame = useCallback(() => {
    if (activeFrameRef.current !== null) {
      cancelAnimationFrame(activeFrameRef.current);
      activeFrameRef.current = null;
    }
  }, []);
  const nearestItemAngleTo = useCallback(
    (value) => {
      if (itemAngle === 0) {
        return value;
      }
      return Math.round(value / itemAngle) * itemAngle;
    },
    [itemAngle],
  );
  const snapTo = useCallback(
    (target, duration = SNAP_DURATION) => {
      cancelActiveFrame();
      if (shouldReduceMotion) {
        rotationRef.current = normalizeAngle(target);
        commitRotation(rotationRef.current);
        return;
      }
      const from = rotationRef.current;
      const delta = shortestDelta(from, target);
      const start = performance.now();
      const tick = (time) => {
        const progress =
          duration <= 0 ? 1 : Math.min((time - start) / duration, 1);
        const eased = easeInOutCubic(progress);
        rotationRef.current = normalizeAngle(from + delta * eased);
        commitRotation(rotationRef.current);
        if (progress < 1) {
          activeFrameRef.current = requestAnimationFrame(tick);
        } else {
          activeFrameRef.current = null;
        }
      };
      activeFrameRef.current = requestAnimationFrame(tick);
    },
    [cancelActiveFrame, commitRotation, shouldReduceMotion],
  );
  const startMomentum = useCallback(() => {
    cancelActiveFrame();
    let velocity = velocityRef.current;
    let last = performance.now();
    const tick = (time) => {
      const dt = time - last;
      last = time;
      rotationRef.current = normalizeAngle(rotationRef.current + velocity * dt);
      velocity *= MOMENTUM_FRICTION ** (dt / 16);
      commitRotation(rotationRef.current);
      if (Math.abs(velocity) < MOMENTUM_EPSILON) {
        if (snap) {
          snapTo(nearestItemAngleTo(rotationRef.current));
        }
        activeFrameRef.current = null;
        return;
      }
      activeFrameRef.current = requestAnimationFrame(tick);
    };
    activeFrameRef.current = requestAnimationFrame(tick);
  }, [cancelActiveFrame, commitRotation, nearestItemAngleTo, snap, snapTo]);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsHoverDevice(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);
  const recomputePause = useCallback(() => {
    const { focus, hidden, hover } = pauseReasonsRef.current;
    setIsPaused(focus || hidden || hover);
  }, []);
  useEffect(() => {
    const handleVisibility = () => {
      pauseReasonsRef.current.hidden = document.hidden;
      recomputePause();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [recomputePause]);
  useEffect(() => {
    if (shouldReduceMotion || !autoRotate || isPaused || items.length === 0) {
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (time) => {
      const dt = time - last;
      last = time;
      rotationRef.current = normalizeAngle(
        rotationRef.current + (autoRotateSpeed * dt) / 1e3,
      );
      commitRotation(rotationRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [
    autoRotate,
    autoRotateSpeed,
    commitRotation,
    isPaused,
    items.length,
    shouldReduceMotion,
  ]);
  useEffect(() => cancelActiveFrame, [cancelActiveFrame]);
  const handlePointerEnter = useCallback(() => {
    pauseReasonsRef.current.hover = true;
    recomputePause();
  }, [recomputePause]);
  const handlePointerLeave = useCallback(() => {
    pauseReasonsRef.current.hover = false;
    recomputePause();
  }, [recomputePause]);
  const handleFocus = useCallback(() => {
    pauseReasonsRef.current.focus = true;
    recomputePause();
  }, [recomputePause]);
  const handleBlur = useCallback(
    (event) => {
      if (event.currentTarget.contains(event.relatedTarget)) {
        return;
      }
      pauseReasonsRef.current.focus = false;
      recomputePause();
    },
    [recomputePause],
  );
  const handlePointerDown = useCallback(
    (event) => {
      cancelActiveFrame();
      dragRef.current = {
        lastTime: performance.now(),
        lastX: event.clientX,
        moved: false,
        pointerId: event.pointerId,
      };
    },
    [cancelActiveFrame],
  );
  const handlePointerMove = useCallback(
    (event) => {
      const drag = dragRef.current;
      if (!drag) {
        return;
      }
      const now = performance.now();
      const dx = event.clientX - drag.lastX;
      if (Math.abs(dx) > DRAG_MOVE_THRESHOLD) {
        drag.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      const dt = Math.max(now - drag.lastTime, 1);
      const delta = dx * ROTATE_SENSITIVITY;
      velocityRef.current =
        velocityRef.current * (1 - VELOCITY_SMOOTHING) +
        (delta / dt) * VELOCITY_SMOOTHING;
      rotationRef.current = normalizeAngle(rotationRef.current + delta);
      commitRotation(rotationRef.current);
      drag.lastX = event.clientX;
      drag.lastTime = now;
    },
    [commitRotation],
  );
  const handlePointerUp = useCallback(
    (event) => {
      const drag = dragRef.current;
      dragRef.current = null;
      if (!drag) {
        return;
      }
      justDraggedRef.current = drag.moved;
      if (!drag.moved) return;
      if (shouldReduceMotion) {
        velocityRef.current = 0;
        if (snap) {
          snapTo(nearestItemAngleTo(rotationRef.current));
        }
        return;
      }
      startMomentum();
    },
    [nearestItemAngleTo, shouldReduceMotion, snap, snapTo, startMomentum],
  );
  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        snapTo(
          rotationRef.current - itemAngle,
          shouldReduceMotion ? 0 : STEP_DURATION,
        );
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        snapTo(
          rotationRef.current + itemAngle,
          shouldReduceMotion ? 0 : STEP_DURATION,
        );
      }
    },
    [itemAngle, shouldReduceMotion, snapTo],
  );
  const handleItemActivate = useCallback(
    (position) => {
      if (justDraggedRef.current) {
        justDraggedRef.current = false;
        return;
      }
      snapTo(-(position * itemAngle));
    },
    [itemAngle, snapTo],
  );
  const nearestTopId = useMemo(() => {
    if (items.length === 0) {
      return;
    }
    let bestId = items[0].id;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const [position, item] of items.entries()) {
      const angle = normalizeAngle(position * itemAngle + currentRotation);
      const distance = Math.abs(shortestDelta(angle, 0));
      if (distance < bestDistance) {
        bestDistance = distance;
        bestId = item.id;
      }
    }
    return bestId;
  }, [items, itemAngle, currentRotation]);
  const highlightedId = activeId ?? nearestTopId;
  const highlightedItem = items.find((item) => item.id === highlightedId);
  const diameter = radius * 2 + ITEM_SIZE;
  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: Interactive draggable widget requires event handlers
    <div
      aria-label="Orbital image wheel"
      className={cn("relative mx-auto touch-none select-none", className)}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerEnter={isHoverDevice ? handlePointerEnter : void 0}
      onPointerLeave={isHoverDevice ? handlePointerLeave : void 0}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      role="application"
      style={{ height: diameter, width: diameter }}
    >
      {items.map((item, position) => {
        const angle = normalizeAngle(position * itemAngle + currentRotation);
        const angleRad = (angle * Math.PI) / 180;
        const x = radius * Math.sin(angleRad);
        const y = radius * Math.cos(angleRad);
        const isActive = highlightedId === item.id;
        return (
          <button
            aria-current={isActive ? "true" : void 0}
            aria-label={item.label ?? item.alt}
            className={cn(
              "absolute top-1/2 left-1/2 flex items-center justify-center overflow-hidden rounded-full border-2 border-transparent shadow-md transition-[border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2",
              isActive && "border-brand shadow-lg",
            )}
            key={item.id}
            onClick={() => handleItemActivate(position)}
            style={{
              height: ITEM_SIZE,
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${faceOutward ? angle : 0}deg) scale(${isActive ? 1.18 : 0.92})`,
              width: ITEM_SIZE,
              zIndex: 100 + Math.round(y),
            }}
            type="button"
          >
            <img
              alt={item.alt}
              className="h-full w-full object-cover"
              draggable={false}
              src={item.image}
            />
          </button>
        );
      })}
      <span aria-live="polite" className="sr-only">
        {highlightedItem
          ? `${highlightedItem.label ?? highlightedItem.alt} selected`
          : null}
      </span>
    </div>
  );
}
const pictures = ["Glacier", "Orbit", "Tide", "Dune", "Eclipse"].map(
  (name, i) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130"><rect width="160" height="130" fill="${["#d1e9ff", "#a4c9ff", "#a6dff4", "#f6debc", "#acbaf0"][i]}"/><circle cx="${38 + i * 17}" cy="42" r="27" fill="#fff9e8"/><path d="M-15 115 Q55 ${i * 18 - 35} 98 77 T180 25 V140 H0" fill="#578cc9"/><path d="M-15 135 Q65 39 126 87 T180 47 V140 H0" fill="#173963"/></svg>`;
    const image = "data:image/svg+xml," + encodeURIComponent(svg);
    return { id: name, name, alt: name, image, src: image };
  },
);
export default function Demo() {
  return <OrbitalImageWheel radius={74} autoRotate={false} items={pictures} />;
}
