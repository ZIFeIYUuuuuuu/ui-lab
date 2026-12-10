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
import { Mic } from "lucide-react";
import { motion } from "motion/react";

export default function Demo() {
  const [count, setCount] = useState(0);
  const [wave, setWave] = useState(0);
  return (
    <section className="grid justify-items-center gap-7">
      <button
        aria-label="触发涟漪"
        onPointerEnter={() => setWave((w) => w + 1)}
        onClick={() => {
          setCount((c) => c + 1);
          setWave((w) => w + 1);
        }}
        className="relative grid size-16 place-items-center rounded-full bg-sky-500 text-white shadow-lg"
      >
        <Mic />
        {wave > 0 &&
          [0, 1].map((i) => (
            <motion.i
              key={wave + "-" + i}
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.8, delay: i * 0.16 }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-sky-400"
            />
          ))}
      </button>
      <output className="text-sm text-slate-500">已触发 {count} 次</output>
    </section>
  );
}
