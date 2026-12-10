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
import { RefreshCw } from "lucide-react";

export default function Demo() {
  const [page, setPage] = useState(0);
  const values = [
    [82, 64, 45],
    [57, 90, 73],
    [92, 53, 68],
  ][page];
  const colors = ["#1a73e8", "#5397ec", "#91b9ea"];
  return (
    <section className="flex items-center gap-7 rounded-3xl bg-white p-6 shadow-sm">
      <svg width="132" height="132">
        {values.map((v, i) => (
          <g key={i} transform="rotate(-90 66 66)" fill="none" strokeWidth="7">
            <circle cx="66" cy="66" r={59 - i * 13} stroke="#edf1f7" />
            <circle
              cx="66"
              cy="66"
              r={59 - i * 13}
              stroke={colors[i]}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - v}
              strokeLinecap="round"
              className="transition-all duration-700"
            />
          </g>
        ))}
      </svg>
      <div className="grid gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <i
              className="size-2 rounded-full"
              style={{ background: colors[i] }}
            />
            {["阅读", "训练", "练习"][i]} <b>{v}%</b>
          </div>
        ))}
        <button
          className="flex items-center gap-2 text-sm text-blue-700"
          onClick={() => setPage((page + 1) % 3)}
        >
          <RefreshCw size={14} />
          刷新
        </button>
      </div>
    </section>
  );
}
