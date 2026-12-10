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
export default function Demo() {
  const [n, set] = React.useState(0);
  return (
    <>
      <button className="rainbow" onClick={() => set(n + 1)}>
        {n ? "\u5DF2\u5F00\u542F \u2713" : "\u5F00\u542F\u5149\u8C31 \u2192"}
      </button>
      <style>{`.rainbow{--s:linear-gradient(90deg,#ffb1be,#e2b8ff,#8ebaff,#9ce9df,#ffde98,#ffb1be);position:relative;color:white;padding:12px 30px;border-radius:999px;border:2px solid transparent;background:linear-gradient(#202434,#202434) padding-box,linear-gradient(#202434 45%,transparent) border-box,var(--s) border-box;background-size:200%;animation:spectrum 3s linear infinite}.rainbow:before{content:"";position:absolute;bottom:-4px;left:20%;width:60%;height:5px;background:var(--s);background-size:200%;filter:blur(6px);animation:inherit}@keyframes spectrum{to{background-position:200% 0}}`}</style>
    </>
  );
}
