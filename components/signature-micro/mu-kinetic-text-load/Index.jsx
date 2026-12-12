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
import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
export function KineticText({
  text,
  as: Tag = "h1",
  className = "",
  style,
  load = false,
  ...rest
}) {
  const reduced = useReducedMotion();
  const mergedStyle = {
    "--hover-padding": "calc(1em / 12)",
    "--text-stroke-width": "calc(1em * 125 / 6000)",
    ...style,
  };

  return (
    <Tag
      {...rest}
      className={["kinetic-text flex flex-wrap justify-center", className].join(
        " ",
      )}
      style={mergedStyle}
    >
      <style>{`
.kinetic-text { font-weight: 300; }
.kinetic-letter {
  will-change: font-weight, -webkit-text-stroke-width, padding;
  -webkit-text-stroke: var(--text-stroke-width) transparent;
  transition: font-weight 0.4s, -webkit-text-stroke-color 0.4s, padding 0.4s;
}
.kinetic-letter:has(+ span + span:hover), .kinetic-letter:hover + span + .kinetic-letter {
  font-weight: 400;
}
.kinetic-letter:has(+ span:hover), .kinetic-letter:hover + .kinetic-letter {
  padding-inline: var(--hover-padding);
  font-weight: 600;
}
.kinetic-letter:hover {
  padding-inline: var(--hover-padding);
  font-weight: 900;
  -webkit-text-stroke-color: currentcolor;
  -webkit-text-stroke-width: calc(var(--text-stroke-width) * 2);
}
@media (prefers-reduced-motion: reduce) {
  .kinetic-letter { transition: none; }
}
`}</style>
      {/* Keep letters as siblings for the upstream :has() and + selectors. */}
      {text.split(" ").flatMap((word, index) =>
        (index ? " " + word : word).split("").map((letter, i) => (
          <motion.span
            key={index + "-" + i}
            initial={
              load && !reduced ? { opacity: 0, y: "0.5em", scale: 0.88 } : false
            }
            animate={{ opacity: 1, y: "0em", scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 17,
              delay: index * 0.16,
            }}
            aria-hidden="true"
            className="kinetic-letter"
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        )),
      )}
      <span className="sr-only">{text}</span>
    </Tag>
  );
}

const examples = ["Made to move", "Touch the type", "Words at play"];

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
        style={{
          fontSize: "clamp(24px,11vw,82px)",
          lineHeight: "1.25",
          letterSpacing: "-0.04em",
        }}
      >
        <KineticText key={run} text={examples[example]} load as="p" />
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
          切换短句
        </button>
      </div>
    </section>
  );
}
