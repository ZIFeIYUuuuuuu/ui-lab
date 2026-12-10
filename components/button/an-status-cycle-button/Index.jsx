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
import { Send, LoaderCircle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Demo() {
  const [state, setState] = useState(0);
  useEffect(() => {
    if (state) {
      const timer = setTimeout(
        () => setState(state === 1 ? 2 : 0),
        state === 1 ? 1100 : 1800,
      );
      return () => clearTimeout(timer);
    }
  }, [state]);
  const Icon = [Send, LoaderCircle, CheckCircle2][state];
  return (
    <motion.button
      animate={{ width: [150, 135, 155][state] }}
      disabled={state !== 0}
      onClick={() => setState(1)}
      className="h-12 overflow-hidden rounded-full bg-blue-600 text-white shadow-md"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ type: "spring", duration: 0.24 }}
          className="flex items-center justify-center gap-2"
        >
          <Icon size={18} className={state === 1 ? "animate-spin" : ""} />
          {["待发送", "发送中", "已送达"][state]}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
