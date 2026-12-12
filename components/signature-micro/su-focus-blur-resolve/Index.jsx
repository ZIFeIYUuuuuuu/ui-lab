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
"use client";
import { RotateCcw, ArrowRightLeft } from "lucide-react";

import { motion, useInView, useReducedMotion } from "motion/react";
import React, { useRef, useState } from "react";

const DURATION_S = 0.76;
const MS = 1000;
// Smooth deceleration — focus-pull ease-out.
const EASE = [0.22, 1, 0.36, 1];

/**
 * FocusBlurResolve — whole-text entrance that pulls from heavy blur to crisp,
 * with a subtle upward drift and scale settle. Ideal for hero headlines and
 * section titles where the moment of resolution feels intentional.
 * From the animate-text catalog (`focus-blur-resolve`).
 */
export function FocusBlurResolve({
  children,
  className = "",
  delay = 0,
  triggerOnView = false,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();
  const play = (!triggerOnView || inView) && !shouldReduceMotion;

  return (
    <span aria-label={children} className={className} ref={ref}>
      <motion.span
        animate={
          play ? { filter: "blur(0px)", opacity: 1, scale: 1, y: 0 } : undefined
        }
        aria-hidden="true"
        initial={
          shouldReduceMotion
            ? { filter: "blur(0px)", opacity: 1, scale: 1, y: 0 }
            : { filter: "blur(14px)", opacity: 0, scale: 1.01, y: 14 }
        }
        style={{ display: "inline-block" }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                delay: delay / MS,
                duration: DURATION_S,
                ease: EASE,
              }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

const examples = ["让细节慢慢清晰", "焦点落在此刻", "看见光的轮廓"];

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
        className="font-semibold tracking-tight"
        style={{ fontSize: "clamp(24px,8.5vw,64px)", lineHeight: "1.4" }}
      >
        <FocusBlurResolve key={run}>{examples[example]}</FocusBlurResolve>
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
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 h-10 focus-visible:outline-2 focus-visible:outline-offset-2 border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f1f3f4]"
        >
          <ArrowRightLeft size={15} aria-hidden="true" />
          切换句子
        </button>
      </div>
    </section>
  );
}
