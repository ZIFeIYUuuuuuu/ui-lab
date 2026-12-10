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
import { AlarmClock } from "lucide-react";
import { motion } from "motion/react";

export default function Demo() {
  const [on, setOn] = useState(false);
  return (
    <section className="flex items-center gap-5 rounded-full bg-white px-7 py-5 shadow-md">
      <motion.span animate={{ rotate: on ? [0, -16, 13, -8, 0] : 0 }}>
        <AlarmClock color={on ? "#1a73e8" : "#8492a4"} />
      </motion.span>
      <div>
        <b
          className="text-3xl tracking-tight transition-colors"
          style={{ color: on ? "#172943" : "#8291a4" }}
        >
          07:30
        </b>
        <p className="text-xs text-slate-500">周一至周五</p>
      </div>
      <button
        role="switch"
        aria-label="工作日闹钟"
        aria-checked={on}
        onClick={() => setOn(!on)}
        className="w-12 rounded-full bg-slate-300 p-1 aria-checked:bg-blue-600"
      >
        <motion.span
          animate={{ x: on ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
          className="block size-5 rounded-full bg-white shadow"
        />
      </button>
    </section>
  );
}
