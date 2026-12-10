/* MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { motion } from "motion/react";
import * as React from "react";
export default function Demo() {
  const [tone, setTone] = React.useState(0);
  const [locked, setLocked] = React.useState(false);
  const colors = ["#bec7d1", "#818b9b", "#708fe6"];
  return (
    <section className="grid justify-items-center gap-6">
      <motion.button
        whileTap={{ scale: 0.96, y: 2 }}
        onClick={() => setLocked(!locked)}
        className="rounded-xl p-[3px] shadow-lg"
        style={{
          background:
            "conic-gradient(from 25deg,#fff,#707b91,#fff,#abb5c9,#565f74,#fff)",
        }}
      >
        <span
          className="block rounded-[9px] px-9 py-3 font-semibold text-slate-900"
          style={{
            background:
              "repeating-linear-gradient(0deg,transparent 0 1px,#ffffff32 1px 2px),linear-gradient(#fff," +
              colors[tone] +
              ")",
            boxShadow: "inset 0 1px white,inset 0 -2px #46516b60",
          }}
        >
          {locked ? "\u89E3\u9664\u9501\u5B9A" : "\u9501\u5B9A\u9762\u677F"}
        </span>
      </motion.button>
      <div className="flex gap-1 rounded-full bg-slate-200/60 p-1">
        {["\u94F6\u767D", "\u949B\u7070", "\u94B4\u84DD"].map((c, i) => (
          <button
            key={c}
            aria-pressed={tone === i}
            className="rounded-full px-3 py-1 text-xs aria-pressed:bg-white aria-pressed:shadow-sm"
            onClick={() => setTone(i)}
          >
            {c}
          </button>
        ))}
      </div>
    </section>
  );
}
