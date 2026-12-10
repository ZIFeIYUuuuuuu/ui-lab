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
import React, { useState, useEffect } from "react";
import { animate } from "motion/react";

export default function Demo() {
  const [target, setTarget] = useState(78);
  const [score, setScore] = useState(0);
  useEffect(() => {
    const tween = animate(score, target, {
      duration: 0.55,
      onUpdate: setScore,
    });
    return () => tween.stop();
  }, [target]);
  return (
    <section className="grid justify-items-center gap-4">
      <svg width="204" height="118" viewBox="0 0 204 118">
        {[false, true].map((active) => (
          <circle
            key={String(active)}
            cx="102"
            cy="102"
            r="88"
            pathLength="200"
            fill="none"
            transform="rotate(180 102 102)"
            stroke={active ? "#1a73e8" : "#dae5f5"}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={active ? score + " 200" : "100 200"}
          />
        ))}
        <text x="102" y="94" textAnchor="middle" fontSize="42" fontWeight="600">
          {Math.round(score)}
        </text>
      </svg>
      <div className="flex gap-2">
        {[45, 78, 96].map((n) => (
          <button
            key={n}
            aria-pressed={target === n}
            className="rounded-full bg-white px-4 py-1 aria-pressed:bg-blue-600 aria-pressed:text-white"
            onClick={() => setTarget(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </section>
  );
}
