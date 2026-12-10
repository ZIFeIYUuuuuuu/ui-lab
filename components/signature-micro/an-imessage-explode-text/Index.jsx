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
import React, { useRef } from "react";
import { motion, useAnimationControls } from "motion/react";

export default function iMessageExplodeText() {
  const controls = useAnimationControls();
  const busy = useRef(false);
  async function burst() {
    if (busy.current) return;
    busy.current = true;
    await controls.start({x:[0,-2,2,0], scale:.92, transition:{duration:.2}});
    await controls.start(i => ({x:Math.cos(i*2.4)*58,y:Math.sin(i*2.4)*47,rotate:(i%2?1:-1)*(55+i*13),scale:1.2,opacity:.55,transition:{duration:.34}}));
    await controls.start({x:0,y:0,rotate:0,scale:1,opacity:1,transition:{type:"spring",stiffness:205,damping:14}});
    busy.current = false;
  }
  return <button aria-label="让文字爆开" onMouseEnter={burst} onClick={burst} className="rounded-3xl rounded-br-md bg-[#1a73e8] px-6 py-3 text-3xl font-bold text-white">{[..."嘭！灵感来了"].map((char,i) => <motion.span key={i} custom={i} animate={controls} className="inline-block">{char}</motion.span>)}</button>;
}
