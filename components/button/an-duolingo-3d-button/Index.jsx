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


export default function DuolingoThreeDButton() {
  const [count, setCount] = useState(0);
  return <div className="relative">
    <button onClick={() => setCount(n => n + 1)} className="relative isolate h-14 rounded-xl border-b-[6px] border-sky-700 bg-sky-500 px-8 font-bold tracking-wide text-white hover:brightness-110 active:translate-y-[5px] active:border-b-[1px]">继续练习</button>
    <output className="absolute inset-x-0 top-full mt-3 text-center text-sm text-sky-700">{count > 0 && `连击 × ${count}`}</output>
  </div>;
}
