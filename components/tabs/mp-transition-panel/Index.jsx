/*
MIT License

Copyright (c) 2024 ibelick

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
app/page.tsx
*/
import React from "react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../_shared/cn.js";
export function TransitionPanel({
  children,
  className,
  transition,
  variants,
  activeIndex,
  ...motionProps
}) {
  return (
    <div className={cn("relative", className)}>
      <AnimatePresence
        initial={false}
        mode="popLayout"
        custom={motionProps.custom}
      >
        <motion.div
          key={activeIndex}
          variants={variants}
          transition={transition}
          initial="enter"
          animate="center"
          exit="exit"
          {...motionProps}
        >
          {children[activeIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
export default function Demo() {
  const [i, setI] = useState(0);
  const titles = ["\u8349\u7A3F", "\u6821\u5BF9", "\u53D1\u5E03"];
  return (
    <main className="w-72 rounded-3xl bg-white p-5 shadow-sm">
      <div className="mb-5 flex gap-2">
        {titles.map((t, k) => (
          <button
            key={t}
            aria-pressed={i === k}
            className="rounded-full px-4 py-1 text-sm aria-pressed:bg-blue-50 aria-pressed:text-[#1a73e8]"
            onClick={() => setI(k)}
          >
            {t}
          </button>
        ))}
      </div>
      <TransitionPanel
        activeIndex={i}
        transition={{ duration: 0.35 }}
        variants={{
          enter: { opacity: 0, scale: 0.95, filter: "blur(6px)" },
          center: { opacity: 1, scale: 1, filter: "blur(0px)" },
          exit: { opacity: 0, scale: 1.03, filter: "blur(6px)" },
        }}
      >
        {[
          "\u8BB0\u4E0B\u7B2C\u4E00\u7248\u60F3\u6CD5\u3002",
          "\u9010\u53E5\u68C0\u67E5\u6587\u5B57\u548C\u7EC6\u8282\u3002",
          "\u51C6\u5907\u5206\u4EAB\u6700\u7EC8\u7248\u672C\u3002",
        ].map((s) => (
          <p className="py-3 font-medium" key={s}>
            {s}
          </p>
        ))}
      </TransitionPanel>
    </main>
  );
}
