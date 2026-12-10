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
import React, { useState } from "react";
import { Zap } from "lucide-react";
import { motion } from "motion/react";

export default function Demo() {
  const [state, setState] = useState(0);
  const level = [14, 62, 100][state];
  return (
    <button
      onClick={() => setState((state + 1) % 3)}
      className="relative isolate flex h-20 w-60 items-center justify-center gap-2 overflow-hidden rounded-full border-4 border-white bg-blue-50 font-semibold text-slate-900 shadow-md"
    >
      <motion.div
        animate={{ width: level + "%" }}
        className="absolute inset-y-0 left-0 -z-10 bg-blue-300"
      >
        <motion.i
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 right-0 size-32 translate-x-1/2 -translate-y-1/2 rounded-[42%] bg-blue-50"
          style={{ right: 56, background: "inherit" }}
        />
      </motion.div>
      <motion.span
        animate={{ scale: state === 1 ? 1 : 0, width: state === 1 ? 22 : 0 }}
      >
        <Zap size={22} />
      </motion.span>
      {["低电", "充电中", "满电"][state]} · {level}%
    </button>
  );
}
