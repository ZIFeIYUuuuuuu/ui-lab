/*
MIT License

Copyright (c) Animata

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
import { useState } from "react";
import { motion } from "motion/react";
function Demo() {
  const [focus, set] = useState(null);
  return (
    <div className="flex gap-2" onMouseLeave={() => set(null)}>
      {["Colors", "System Design", "Theming"].map((title, i) => (
        <motion.button
          key={title}
          onFocus={() => set(i)}
          onBlur={() => set(null)}
          onMouseEnter={() => set(i)}
          onClick={() => set(i)}
          animate={{
            y: focus === i ? -8 : 0,
            filter: focus !== null && focus !== i ? "blur(2px)" : "blur(0px)",
            scale: focus !== null && focus !== i ? 0.94 : 1,
          }}
          className="grid w-[min(28vw,130px)] gap-4 rounded-2xl p-3 text-left shadow-md"
          style={{ background: ["#fff", "#e2efff", "#eae5ff"][i] }}
        >
          <b>{title}</b>
          {["#5264e8", "#ec619e", "#fa9259"].map((color) => (
            <span key={color} className="flex items-center gap-2 text-xs">
              <i className="size-4 rounded" style={{ background: color }} />
              {color}
            </span>
          ))}
        </motion.button>
      ))}
    </div>
  );
}
export { Demo as default };
