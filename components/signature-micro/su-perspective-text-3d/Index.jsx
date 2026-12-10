/* MIT License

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
import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
export default function Flip() {
  const [hover, setHover] = useState(false),
    [locked, setLocked] = useState(false);
  const face = { position: "absolute", inset: 0, backfaceVisibility: "hidden" };
  return (
    <button
      aria-label="翻转标语"
      aria-pressed={locked}
      className="relative h-16 w-72 max-w-full text-4xl font-black tracking-tight"
      style={{ perspective: 600 }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={() => setLocked(!locked)}
    >
      <motion.span
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateX: hover || locked ? -90 : 0 }}
      >
        <span
          style={{ ...face, transform: "translateZ(32px)" }}
          className="grid place-items-center"
        >
          LOOK CLOSER
        </span>
        <span
          style={{ ...face, transform: "rotateX(90deg) translateZ(32px)" }}
          className="grid place-items-center text-blue-600"
        >
          发现另一面
        </span>
      </motion.span>
    </button>
  );
}
