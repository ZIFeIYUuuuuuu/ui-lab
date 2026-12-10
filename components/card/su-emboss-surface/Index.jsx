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
import { Fingerprint } from "lucide-react";
const modes = ["凸起", "压印", "纯平"];
const shadows = [
  "5px 5px 10px #c5cbd2,-5px -5px 10px white",
  "inset 5px 5px 10px #c5cbd2,inset -5px -5px 10px white",
  "0 0 0 transparent",
];
export default function Surface() {
  const [mode, set] = useState(0);
  return (
    <button
      onClick={() => set((mode + 1) % 3)}
      className="flex w-56 flex-col items-center gap-4 rounded-3xl bg-[#edf0f3] p-6 text-slate-600"
      style={{ boxShadow: "6px 6px 16px #d3d8dd,-6px -6px 16px white" }}
    >
      <span
        className="rounded-2xl p-4 transition-shadow duration-300"
        style={{ boxShadow: shadows[mode] }}
      >
        <Fingerprint size={44} strokeWidth={1.25} />
      </span>
      <span>
        {modes[mode]} <small className="ml-2 text-slate-500">点击切换</small>
      </span>
    </button>
  );
}
