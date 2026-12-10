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
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useId } from "react";
export function TextMorph({
  children,
  as: Component = "p",
  className,
  style,
  variants,
  transition,
}) {
  const uniqueId = useId();
  const characters = useMemo(() => {
    const charCounts = {};
    return children.split("").map((char) => {
      const lowerChar = char.toLowerCase();
      charCounts[lowerChar] = (charCounts[lowerChar] || 0) + 1;
      return {
        id: `${uniqueId}-${lowerChar}${charCounts[lowerChar]}`,
        label: char === " " ? "\xA0" : char,
      };
    });
  }, [children, uniqueId]);
  const defaultVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  };
  const defaultTransition = {
    type: "spring",
    stiffness: 280,
    damping: 18,
    mass: 0.3,
  };
  return (
    <Component className={cn(className)} aria-label={children} style={style}>
      <AnimatePresence mode="popLayout" initial={false}>
        {characters.map((character) => (
          <motion.span
            key={character.id}
            layoutId={character.id}
            className="inline-block"
            aria-hidden="true"
            initial="initial"
            animate="animate"
            exit="exit"
            variants={variants || defaultVariants}
            transition={transition || defaultTransition}
          >
            {character.label}
          </motion.span>
        ))}
      </AnimatePresence>
    </Component>
  );
}
const pill =
  "rounded-full bg-blue-50 px-5 py-2 text-sm font-medium text-[#1a73e8]";
export default function Demo() {
  const [i, setI] = useState(0);
  const next = () => setI((v) => v + 1);
  const words = ["Make it move", "Move with me", "Time to move"];
  return (
    <main className="grid justify-items-center gap-6">
      <TextMorph className="relative text-4xl font-semibold tracking-tight">
        {words[i % 3]}
      </TextMorph>
      <button className={pill} onClick={next}>
        切换标语 ↗
      </button>
    </main>
  );
}
