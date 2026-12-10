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


export default function GlitchText() {
  const [loop,setLoop] = useState(false);
  const [run,setRun] = useState(0);
  return <div className="grid justify-items-center gap-3">
    <style>{`@keyframes rgbSlice {0%,100%{transform:translate(0);opacity:0}15%,60%{transform:translate(-6px,2px);opacity:1}35%,85%{transform:translate(6px,-2px);opacity:1}}`}</style>
    <button onMouseEnter={() => setRun(n=>n+1)} onClick={() => setRun(n=>n+1)} className="relative font-mono text-5xl font-black tracking-tight">SIGNAL
    <span aria-hidden="true" key={run+":"+loop}>{["#009ed0","#e1328b"].map((color,i)=><span key={color} className="absolute inset-0" style={{color,opacity:0,clipPath:i?"inset(51% 0 17%)":"inset(16% 0 51%)",animation:run||loop?`rgbSlice .55s steps(2) ${i*.04}s ${loop?"infinite":"1"} ${i?"reverse":"normal"}`:undefined}}>SIGNAL</span>)}</span></button>
    <button aria-pressed={loop} className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800" onClick={()=>setLoop(!loop)}>{loop?"持续触发":"单次触发"}</button></div>;
}
