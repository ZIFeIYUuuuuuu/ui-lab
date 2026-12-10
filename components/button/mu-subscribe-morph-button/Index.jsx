/*
MIT License

Copyright (c) Magic UI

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
import { AnimatePresence, motion } from "motion/react";
import { Check, Bell } from "lucide-react";
export default function Demo() {
  const [n, set] = React.useState(0);
  return (
    <>
      <button
        aria-pressed={!!n}
        className="rounded-xl bg-blue-600 text-white w-36 h-12 overflow-hidden"
        onClick={() => set(+!n)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={n}
            initial={{ y: -30 }}
            animate={{ y: 0 }}
            exit={{ y: 30 }}
            transition={{ duration: 0.16 }}
            className="flex items-center justify-center gap-2"
          >
            {n ? <Check size={17} /> : <Bell size={17} />}{" "}
            {n ? "\u5DF2\u8BA2\u9605" : "\u8BA2\u9605\u66F4\u65B0"}
          </motion.span>
        </AnimatePresence>
      </button>
    </>
  );
}
