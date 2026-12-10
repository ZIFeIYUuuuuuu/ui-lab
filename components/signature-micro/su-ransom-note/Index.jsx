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
import { Shuffle } from "lucide-react";
const scatter = () =>
  Array.from("REMIX", () => ({
    rotate: Math.random() * 24 - 12,
    y: Math.random() * 14 - 7,
  }));
export default function Ransom() {
  const [poses, set] = useState(scatter);
  return (
    <section className="text-center">
      <div className="mb-8 flex gap-1">
        {Array.from("REMIX", (letter, i) => (
          <motion.span
            key={i}
            animate={poses[i]}
            whileHover={{ rotate: 0, y: -4, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 340, damping: 16 }}
            className="inline-block px-2 py-1 text-5xl font-black shadow-md"
            style={{
              fontFamily: i % 2 ? "Georgia" : "sans-serif",
              background: ["#fff", "#1a73e8", "#dceaff"][i % 3],
              color: i % 3 === 1 ? "white" : "#173a69",
            }}
          >
            {letter}
          </motion.span>
        ))}
      </div>
      <button
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm"
        onClick={() => set(scatter())}
      >
        <Shuffle size={15} />
        随机重排
      </button>
    </section>
  );
}
