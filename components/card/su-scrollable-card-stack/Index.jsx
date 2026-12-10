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
import { Layers } from "lucide-react";
const cards = [
  ["收集灵感", "保存值得回看的设计。"],
  ["整理笔记", "把观察写成一条清晰的笔记。"],
  ["分享发现", "与团队分享你的收藏。"],
];
export default function Stack() {
  const [index, set] = useState(0),
    last = useRef(-Infinity);
  const move = (d) => set((i) => (i + d + 3) % 3);
  return (
    <section
      tabIndex={0}
      aria-label="卡片堆，使用上下方向键切换"
      onKeyDown={(e) => {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          move(e.key === "ArrowDown" ? 1 : -1);
        }
      }}
      onWheel={(e) => {
        if (e.deltaY && performance.now() - last.current > 350) {
          move(Math.sign(e.deltaY));
          last.current = performance.now();
        }
      }}
      className="w-64 max-w-full"
    >
      <div className="relative h-36">
        {cards.map(([title, desc], i) => {
          const depth = (i - index + 3) % 3;
          return (
            <motion.article
              key={title}
              aria-hidden={depth !== 0}
              animate={{ y: depth * 9, scale: 1 - depth * 0.055 }}
              style={{ zIndex: 3 - depth }}
              className="absolute inset-x-0 top-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-md"
            >
              <Layers size={19} className="text-blue-600" />
              <h2 className="mt-3 font-bold">{title}</h2>
              <p className="text-sm text-slate-500">{desc}</p>
            </motion.article>
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        {cards.map(([t], i) => (
          <button
            key={t}
            aria-label={t}
            aria-pressed={index === i}
            onClick={() => set(i)}
            className={
              "h-2 w-2 rounded-full " +
              (i === index ? "bg-blue-600" : "bg-slate-300")
            }
          />
        ))}
      </div>
    </section>
  );
}
