/*
MIT License

Copyright (c) Magic UI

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
"use client";
import { RotateCcw, ArrowRightLeft } from "lucide-react";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const DEFAULT_COLORS = ["#c679c4", "#fa3d1d", "#ffb005", "#e1e1fe", "#0358f7"];
const BAND_HALF = 17;
const SWEEP_START = -BAND_HALF;
const SWEEP_END = 100 + BAND_HALF;

const sweepEase = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function buildGradient(pos, colors, textColor) {
  const bandStart = pos - BAND_HALF;
  const bandEnd = pos + BAND_HALF;

  if (bandStart >= 100) {
    return `linear-gradient(90deg, ${textColor}, ${textColor})`;
  }
  const n = colors.length;
  const parts = [];

  if (bandStart > 0)
    parts.push(`${textColor} 0%`, `${textColor} ${bandStart.toFixed(2)}%`);

  colors.forEach((c, i) => {
    const pct = n === 1 ? pos : bandStart + (i / (n - 1)) * BAND_HALF * 2;
    parts.push(`${c} ${pct.toFixed(2)}%`);
  });

  if (bandEnd < 100)
    parts.push(`transparent ${bandEnd.toFixed(2)}%`, `transparent 100%`);

  return `linear-gradient(90deg, ${parts.join(", ")})`;
}

function measureWidths(el, texts) {
  const ghost = el.cloneNode();
  Object.assign(ghost.style, {
    position: "absolute",
    visibility: "hidden",
    pointerEvents: "none",
    width: "auto",
    whiteSpace: "nowrap",
  });
  el.parentElement.appendChild(ghost);
  const widths = texts.map((t) => {
    ghost.textContent = t;
    return ghost.getBoundingClientRect().width;
  });
  ghost.remove();
  return widths;
}

export function DiaTextReveal({
  text,
  colors = DEFAULT_COLORS,
  textColor = "var(--foreground, #edf2ff)",
  duration = 1.5,
  delay = 0,
  repeat = false,
  repeatDelay = 0.5,
  startOnView = true,
  once = true,
  className,
  fixedWidth = false,
  ...props
}) {
  const texts = Array.isArray(text) ? text : [text];
  const isMulti = texts.length > 1;
  const prefersReducedMotion = useReducedMotion();

  const spanRef = useRef(null);
  const opts = { duration, delay, repeat, repeatDelay, texts };
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  const indexRef = useRef(0);
  const hasPlayedRef = useRef(false);
  const timerRef = useRef(undefined);
  const stopRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [measuredWidths, setMeasuredWidths] = useState([]);

  const sweepPos = useMotionValue(SWEEP_START);

  const backgroundImage = useTransform(sweepPos, (pos) =>
    buildGradient(pos, colors, textColor),
  );

  const isInView = useInView(spanRef, { once, amount: 0.1 });

  useEffect(() => {
    const el = spanRef.current;
    if (!el || !isMulti) return;
    setMeasuredWidths(measureWidths(el, texts));
  }, [Array.isArray(text) ? text.join("\0") : text]);

  useEffect(() => {
    if (prefersReducedMotion) {
      sweepPos.set(SWEEP_END);
      return;
    }
    if (startOnView && !isInView) return;
    if (once && hasPlayedRef.current) return;

    const play = () => {
      const { duration, delay, repeat, repeatDelay, texts } = optsRef.current;

      sweepPos.set(SWEEP_START);

      const controls = animate(sweepPos, SWEEP_END, {
        duration,
        delay,
        ease: sweepEase,
        onComplete() {
          hasPlayedRef.current = true;
          if (!repeat) return;
          timerRef.current = setTimeout(() => {
            const next = (indexRef.current + 1) % texts.length;
            indexRef.current = next;
            setActiveIndex(next);
            play();
          }, repeatDelay * 1000);
        },
      });

      stopRef.current = () => controls.stop();
    };
    play();

    return () => {
      stopRef.current?.();
      clearTimeout(timerRef.current);
    };
  }, [isInView, startOnView, once, prefersReducedMotion, sweepPos]);

  const fixedW =
    isMulti && fixedWidth && measuredWidths.length > 0
      ? Math.max(...measuredWidths)
      : undefined;

  const animatedW =
    isMulti && !fixedWidth && measuredWidths[activeIndex] != null
      ? measuredWidths[activeIndex]
      : undefined;

  return (
    <motion.span
      ref={spanRef}
      className={["align-bottom leading-none text-inherit", className].join(
        " ",
      )}
      style={{
        transform: "translateY(-2px)",
        color: "transparent",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        backgroundSize: "100% 100%",
        backgroundImage,
        ...(isMulti && {
          display: "inline-block",
          overflow: "hidden",
          whiteSpace: "nowrap",
          verticalAlign: "text-center",
          ...(fixedW != null && { width: fixedW }),
        }),
      }}
      animate={animatedW != null ? { width: animatedW } : undefined}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      {...props}
    >
      {texts[activeIndex]}
    </motion.span>
  );
}

const examples = [
  "Connecting the dots",
  "Gathering ideas",
  "Finding a pattern",
];

export default function Index() {
  const [example, setExample] = useState(0);
  const [run, setRun] = useState(0);
  function replay() {
    setRun((n) => n + 1);
  }
  function next() {
    setExample((i) => (i + 1) % examples.length);
    replay();
  }
  return (
    <section
      className="grid w-full justify-items-center text-center"
      style={{ gap: "clamp(24px, 7vh, 40px)" }}
    >
      <div
        aria-live="polite"
        aria-atomic="true"
        className="font-semibold"
        style={{
          fontSize: "clamp(22px,7.4vw,56px)",
          letterSpacing: "-0.045em",
          lineHeight: "1.25",
        }}
      >
        <DiaTextReveal key={run} text={examples[example]} />
      </div>
      <div className="flex items-center justify-center gap-3 text-sm font-medium">
        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-white hover:bg-[#1765cc] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <RotateCcw size={15} aria-hidden="true" />
          重播加载
        </button>
        <button
          type="button"
          onClick={next}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 h-10 focus-visible:outline-2 focus-visible:outline-offset-2 border-white/25 bg-white/5 text-white hover:bg-white/15"
        >
          <ArrowRightLeft size={15} aria-hidden="true" />
          切换短句
        </button>
      </div>
    </section>
  );
}
