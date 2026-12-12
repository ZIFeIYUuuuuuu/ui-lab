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
import React, { useEffect, useState, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../_shared/cn.js";
import { RotateCcw, Asterisk } from "lucide-react";
const CURTAIN_EXIT_S = 0.5;
const EASE_MOVE = [0.645, 0.045, 0.355, 1];
const CurtainVariant = ({ background, shouldReduceMotion, stage }) => {
  const exiting = stage === "exiting";
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: CURTAIN_EXIT_S, ease: EASE_MOVE };
  const leftExit = shouldReduceMotion ? { opacity: 0 } : { opacity: 1, x: "-100%" };
  const rightExit = shouldReduceMotion ? { opacity: 0 } : { opacity: 1, x: "100%" };
  return (
    <div aria-hidden="true" className="absolute inset-0 flex">
      <motion.div
        animate={exiting ? leftExit : { opacity: 1, x: 0 }}
        className={cn("h-full w-1/2", background)}
        initial={false}
        transition={transition}
      />
      <motion.div
        animate={exiting ? rightExit : { opacity: 1, x: 0 }}
        className={cn("h-full w-1/2", background)}
        initial={false}
        transition={transition}
      />
    </div>
  );
};

export function PagePreloader({ duration = 1400, onComplete }) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState("hold");
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (stage !== "hold") return;
    const start = performance.now();
    let frame;
    function tick(now) {
      const fraction =
        reduce || duration <= 0 ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
      setCount(Math.floor(100 * fraction));
      if (fraction === 1) setStage("exiting");
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, stage, reduce]);
  useEffect(() => {
    if (stage !== "exiting") return;
    const id = setTimeout(
      () => {
        setStage("idle");
        onComplete?.();
      },
      reduce ? 0 : CURTAIN_EXIT_S * 1000,
    );
    return () => clearTimeout(id);
  }, [stage, onComplete, reduce]);
  if (stage === "idle") return null;
  return (
    <div
      role="status"
      aria-label="开屏中"
      className="absolute inset-0 z-10 overflow-hidden text-white"
    >
      <CurtainVariant background="bg-[#1a73e8]" stage={stage} shouldReduceMotion={reduce} />
      <motion.div
        className="absolute inset-0 grid place-items-center font-semibold tabular-nums"
        style={{ fontSize: "clamp(60px,12vw,100px)", letterSpacing: "-.05em" }}
        initial={false}
        animate={{ opacity: stage === "hold" ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.15 }}
        aria-hidden="true"
      >
        <span>
          {String(count).padStart(2, "0")}
          <sup className="ml-1" style={{ fontSize: ".34em" }}>
            %
          </sup>
        </span>
      </motion.div>
    </div>
  );
}
export default function Index() {
  const [loading, setLoading] = useState(true);
  const done = useCallback(() => setLoading(false), []);
  return (
    <section
      className="relative isolate flex w-full flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-sm"
      style={{
        height: "clamp(200px,83vh,350px)",
        maxWidth: "600px",
        borderColor: "#e2e5ea",
        padding: "5%",
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 300 300"
        className="absolute top-1/2 -translate-y-1/2 text-[#1a73e8]"
        style={{ right: "-3%", width: "54%" }}
      >
        {Array.from({ length: 38 }, (_, i) => (
          <ellipse
            key={i}
            cx="150"
            cy="102"
            rx="49"
            ry="94"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            transform={"rotate(" + (i * 360) / 38 + " 150 150)"}
          />
        ))}
      </svg>
      <div className="flex items-center gap-2 text-xs font-semibold tracking-widest">
        <Asterisk strokeWidth={3} className="text-[#1a73e8]" size={22} /> FORMA
      </div>
      <div>
        <h2
          className="leading-none font-semibold"
          style={{ fontSize: "clamp(32px,9vw,60px)", letterSpacing: "-.065em" }}
        >
          Forma 26
        </h2>
        <p className="mt-2 text-sm tracking-widest text-[#5f6368]">动态设计展</p>
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={() => setLoading(true)}
        className="flex h-9 w-fit cursor-pointer items-center gap-2 rounded-full bg-[#1a73e8] px-4 text-sm text-white hover:bg-[#1765cc]"
      >
        <RotateCcw size={15} />
        重播开屏
      </button>
      {loading && <PagePreloader onComplete={done} />}
    </section>
  );
}
