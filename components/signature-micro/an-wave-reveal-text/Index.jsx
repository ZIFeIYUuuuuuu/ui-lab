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
import { RotateCcw } from "lucide-react";
import { motion } from "motion/react";

export default function WaveRevealText() {
  const [run,setRun] = useState(0);
  return <div className="grid justify-items-center gap-5"><div key={run} aria-label="让灵感起浪" className="text-4xl font-bold tracking-tight text-blue-900">{[..."让灵感起浪"].map((char,i)=><motion.span aria-hidden="true" key={i} className="inline-block" initial={{opacity:0,y:20,scale:.84,filter:"blur(8px)"}} animate={{opacity:1,y:0,scale:1,filter:"blur(0px)"}} transition={{delay:i*.05,duration:.65}}>{char}</motion.span>)}</div><button className="flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm text-blue-700 shadow-sm" onClick={()=>setRun(n=>n+1)}><RotateCcw size={14}/>重播</button></div>;
}
