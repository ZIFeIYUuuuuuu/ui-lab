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
import { Play, Pause } from "lucide-react";
import { motion } from "motion/react";

export default function MusicStackCard() {
  const [front,setFront] = useState(0);
  const [playing,setPlaying] = useState(false);
  const albums = [["Afterglow","Sola","#ee8844","#622343"],["Tidal","Pelago","#46c3b5","#124767"],["Night Drive","Lumen","#ac82ea","#39316a"]];
  return <div className="grid justify-items-center gap-3"><button aria-label={`下一张专辑，当前 ${albums[front][0]}`} className="relative h-36 w-48 [perspective:900px]" onClick={()=>setFront(n=>(n+1)%3)}>
    {albums.map(([title,artist,light,dark],i)=>{
      const depth=(i-front+3)%3;
      return <motion.span key={title} animate={{x:depth*20,y:depth*2,rotateY:depth*9,scale:1-depth*.06}} style={{zIndex:3-depth,background:`repeating-radial-gradient(circle at ${25+i*20}% 18%,transparent 0 7px,#ffffff32 8px 9px),linear-gradient(145deg,${light},${dark})`}} className="absolute top-0 left-0 flex size-36 flex-col justify-end rounded-xl p-3 text-left text-white shadow-lg"><strong className="text-lg">{title}</strong><small>{artist}</small></motion.span>;
    })}</button><button aria-pressed={playing} onClick={()=>setPlaying(!playing)} className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm shadow-sm">{playing?<Pause size={14}/>:<Play size={14}/>} {playing?"暂停":"播放"}</button></div>;
}
