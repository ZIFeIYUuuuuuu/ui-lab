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
import { ArrowUpRight } from "lucide-react";

export default function ExternalLinkButton() {
  const [count, setCount] = useState(0);
  return <div className="relative"><button onClick={() => setCount(n => n+1)} className="group flex items-center gap-3 rounded-full bg-[#1a73e8] px-6 py-3 font-semibold text-white">打开链接
    <span className="relative size-5 overflow-hidden"><ArrowUpRight className="absolute size-5 transition-transform group-hover:translate-x-full group-hover:-translate-y-full"/><ArrowUpRight className="absolute size-5 -translate-x-full translate-y-full transition-transform group-hover:translate-0"/></span></button>
    <output className="absolute inset-x-0 mt-2 text-center text-sm text-blue-700">{count > 0 && `已触发 × ${count}`}</output></div>;
}
