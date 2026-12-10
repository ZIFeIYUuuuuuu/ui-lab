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
import React from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { cn } from "../../_shared/cn.js";
export function AnimatedCircularProgressBar({
  max = 100,
  min = 0,
  value = 0,
  gaugePrimaryColor,
  gaugeSecondaryColor,
  className,
}) {
  const animated = useSpring(value, { stiffness: 90, damping: 20 });
  React.useEffect(() => {
    animated.set(value);
  }, [value, animated]);
  const label = useTransform(animated, (x) => Math.round(x) + "%");
  const circumference = 2 * Math.PI * 45;
  const percentPx = circumference / 100;
  const currentPercent = Math.round(((value - min) / (max - min)) * 100);
  return (
    <div
      className={cn("relative size-40 text-2xl font-semibold", className)}
      style={{
        "--circle-size": "100px",
        "--circumference": circumference,
        "--percent-to-px": `${percentPx}px`,
        "--gap-percent": "5",
        "--offset-factor": "0",
        "--transition-length": "1s",
        "--transition-step": "200ms",
        "--delay": "0s",
        "--percent-to-deg": "3.6deg",
        transform: "translateZ(0)",
      }}
    >
      <svg
        fill="none"
        className="size-full"
        strokeWidth="2"
        viewBox="0 0 100 100"
      >
        {currentPercent <= 90 && currentPercent >= 0 && (
          <circle
            cx="50"
            cy="50"
            r="45"
            strokeWidth="10"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-100"
            style={{
              stroke: gaugeSecondaryColor,
              "--stroke-percent": 90 - currentPercent,
              "--offset-factor-secondary": "calc(1 - var(--offset-factor))",
              strokeDasharray:
                "calc(var(--stroke-percent) * var(--percent-to-px)) var(--circumference)",
              transform:
                "rotate(calc(1turn - 90deg - (var(--gap-percent) * var(--percent-to-deg) * var(--offset-factor-secondary)))) scaleY(-1)",
              transition: "all var(--transition-length) ease var(--delay)",
              transformOrigin:
                "calc(var(--circle-size) / 2) calc(var(--circle-size) / 2)",
            }}
          />
        )}
        <circle
          cx="50"
          cy="50"
          r="45"
          strokeWidth="10"
          strokeDashoffset="0"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-100"
          style={{
            stroke: gaugePrimaryColor,
            "--stroke-percent": currentPercent,
            strokeDasharray:
              "calc(var(--stroke-percent) * var(--percent-to-px)) var(--circumference)",
            transition:
              "var(--transition-length) ease var(--delay),stroke var(--transition-length) ease var(--delay)",
            transitionProperty: "stroke-dasharray,transform",
            transform:
              "rotate(calc(-90deg + var(--gap-percent) * var(--offset-factor) * var(--percent-to-deg)))",
            transformOrigin:
              "calc(var(--circle-size) / 2) calc(var(--circle-size) / 2)",
          }}
        />
      </svg>
      <span
        data-current-value=<motion.span>{label}</motion.span>
        className="animate-in fade-in absolute inset-0 m-auto size-fit delay-(--delay) duration-(--transition-length) ease-linear"
      >
        <motion.span>{label}</motion.span>
      </span>
    </div>
  );
}
export default function Demo() {
  const [n, set] = React.useState(0);
  return (
    <>
      <section className="grid justify-items-center gap-3">
        <svg width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="arc">
              <stop stopColor="#74c8ff" />
              <stop offset="1" stopColor="#1a73e8" />
            </linearGradient>
          </defs>
        </svg>
        <AnimatedCircularProgressBar
          value={n}
          gaugePrimaryColor="url(#arc)"
          gaugeSecondaryColor="#dce8fa"
          className="size-32"
        />
        <div>
          <button onClick={() => set(Math.min(100, n + 20))}>+20%</button>
          <button onClick={() => set(0)}>重置</button>
        </div>
      </section>
      <style>{`section button{padding:6px 12px;color:#165bb0;background:#e7effb;border-radius:999px;margin:0 3px}`}</style>
    </>
  );
}
