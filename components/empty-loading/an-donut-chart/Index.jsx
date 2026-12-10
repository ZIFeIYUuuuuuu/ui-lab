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

export default function Demo() {
  const [selected, setSelected] = useState(0);
  const values = [48, 32, 20],
    labels = ["设计", "开发", "研究"];
  return (
    <svg width="194" height="194" viewBox="0 0 200 200">
      {values.map((value, i) => (
        <circle
          key={i}
          tabIndex={0}
          role="button"
          aria-label={labels[i]}
          onFocus={() => setSelected(i)}
          onMouseEnter={() => setSelected(i)}
          onClick={() => setSelected(i)}
          onKeyDown={(e) => {
            if ([" ", "Enter"].includes(e.key)) setSelected(i);
          }}
          cx="100"
          cy="100"
          r="70"
          fill="none"
          stroke={["#297adf", "#819fc4", "#bbcddd"][i]}
          strokeWidth={selected === i ? 23 : 18}
          pathLength="100"
          strokeDasharray={value - 1.5 + " 100"}
          transform={`rotate(${[-90, 82.8, 198][i]} 100 100)`}
          className="cursor-pointer transition-all duration-300"
        />
      ))}
      <text x="100" y="100" fontSize="32" textAnchor="middle" fontWeight="600">
        {values[selected]}%
      </text>
      <text x="100" y="123" textAnchor="middle" fill="#65748a">
        {labels[selected]}
      </text>
    </svg>
  );
}
