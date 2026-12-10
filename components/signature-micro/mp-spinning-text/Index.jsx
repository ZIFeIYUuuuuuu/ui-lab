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
import { cn } from "../../_shared/cn.js";
import { motion } from "motion/react";
const BASE_TRANSITION = {
  repeat: Infinity,
  ease: "linear",
};
const BASE_ITEM_VARIANTS = {
  hidden: {
    opacity: 1,
  },
  visible: {
    opacity: 1,
  },
};
export function SpinningText({
  children,
  duration = 10,
  style,
  className,
  reverse = false,
  fontSize = 1,
  radius = 5,
  transition,
  variants,
}) {
  const letters = children.split("");
  const totalLetters = letters.length;
  const finalTransition = {
    ...BASE_TRANSITION,
    ...transition,
    duration: transition?.duration ?? duration,
  };
  const containerVariants = {
    visible: { rotate: reverse ? -360 : 360 },
    ...variants?.container,
  };
  const itemVariants = {
    ...BASE_ITEM_VARIANTS,
    ...variants?.item,
  };
  return (
    <motion.div
      className={cn("relative", className)}
      style={{
        ...style,
      }}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      transition={finalTransition}
    >
      {letters.map((letter, index) => (
        <motion.span
          aria-hidden="true"
          key={`${index}-${letter}`}
          variants={itemVariants}
          className="absolute left-1/2 top-1/2 inline-block"
          style={{
            "--index": index,
            "--total": totalLetters,
            "--font-size": fontSize,
            "--radius": radius,
            fontSize: `calc(var(--font-size, 2) * 1rem)`,
            transform: `
                  translate(-50%, -50%)
                  rotate(calc(360deg / var(--total) * var(--index)))
                  translateY(calc(var(--radius, 5) * -1ch))
                `,
            transformOrigin: "center",
          }}
        >
          {letter}
        </motion.span>
      ))}
      <span className="sr-only">{children}</span>
    </motion.div>
  );
}
export default function Demo() {
  const [i, setI] = useState(0);
  const next = () => setI((v) => v + 1);
  return (
    <button
      aria-label="反转印章方向"
      onClick={next}
      className="relative grid size-40 place-items-center rounded-full bg-white text-[#1a73e8] shadow-sm"
    >
      <SpinningText
        reverse={Boolean(i % 2)}
        radius={8}
        className="absolute inset-0 font-mono font-bold"
        fontSize={0.85}
      >
        {"MOTION STUDIO • MOTION STUDIO • "}
      </SpinningText>
      <span className="text-4xl">{i % 2 ? "\u21BA" : "\u21BB"}</span>
    </button>
  );
}
