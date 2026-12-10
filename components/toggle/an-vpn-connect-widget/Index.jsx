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
import React, { useState, useEffect } from "react";
import { Power, ShieldCheck, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";

export default function Demo() {
  const [state, setState] = useState(0);
  useEffect(() => {
    if (state === 1) {
      const timer = setTimeout(() => setState(2), 950);
      return () => clearTimeout(timer);
    }
  }, [state]);
  const Icon = [Power, LoaderCircle, ShieldCheck][state];
  return (
    <section className="grid justify-items-center gap-6 rounded-3xl bg-white px-12 py-6 shadow-sm">
      <small className="text-slate-500">东京节点</small>
      <button
        disabled={state === 1}
        aria-label="切换连接"
        onClick={() => setState(state === 2 ? 0 : 1)}
        className="relative grid size-16 place-items-center rounded-full bg-blue-600 text-white"
      >
        <motion.i
          animate={{ scale: [1, 1.35], opacity: [0.45, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="absolute inset-0 rounded-full border-2 border-blue-500"
        />
        <Icon className={state === 1 ? "animate-spin" : ""} />
      </button>
      <b aria-live="polite">{["未连接", "连接中", "已加密连接"][state]}</b>
    </section>
  );
}
