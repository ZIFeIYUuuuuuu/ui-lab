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
import { Sparkle } from "lucide-react";
import { motion } from "motion/react";

export default function AISparkleButton() {
  const [ready, setReady] = useState(false);
  return <button onClick={() => setReady(!ready)} className="group relative rounded-full border-4 border-blue-200 bg-linear-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-110 active:scale-105">
    <span className="flex items-center gap-2"><Sparkle size={17} fill="white"/>{ready ? "灵感已生成" : "生成灵感"}</span>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {Array.from({length:20}, (_, i) => {
        const angle = i * Math.PI / 10;
        return <motion.span key={i} className="absolute left-1/2 top-1/2 text-sky-400" animate={{x:[95*Math.cos(angle),64*Math.cos(angle)],y:[46*Math.sin(angle),24*Math.sin(angle)],rotate:[0,90],opacity:[0,1,0]}} transition={{duration:1.6,delay:i*.09,repeat:Infinity}}><Sparkle size={5+i%5} fill="currentColor"/></motion.span>;
      })}
    </span>
  </button>;
}
