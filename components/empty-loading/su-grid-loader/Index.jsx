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
import { motion } from "motion/react";
export default function Demo() {
  const [mode, set] = React.useState(0);
  const names = ["\u6CE2\u6D6A", "\u87BA\u65CB", "\u547C\u5438"];
  const spiral = [0, 1, 2, 7, 8, 3, 6, 5, 4];
  return (
    <button
      onClick={() => set((mode + 1) % 3)}
      className="grid justify-items-center gap-4 rounded-2xl border border-blue-100 bg-white px-10 py-6 shadow-sm"
    >
      <span className="grid grid-cols-3 gap-1.5">
        {spiral.map((order, i) => (
          <motion.i
            key={mode + "-" + i}
            className="size-4 rounded-[4px] bg-sky-500"
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.83, 1, 0.83] }}
            transition={{
              duration: 1.35,
              repeat: Infinity,
              delay:
                mode === 2
                  ? 0
                  : (mode === 1 ? order : (i % 3) + Math.floor(i / 3)) * 0.1,
            }}
          />
        ))}
      </span>
      <span className="text-xs font-medium text-slate-600">
        {names[mode]} ↻
      </span>
    </button>
  );
}
