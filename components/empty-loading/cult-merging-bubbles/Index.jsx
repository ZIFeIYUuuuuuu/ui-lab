/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
import { useState as useCounter } from "react";
export default function Demo() {
  const [count, setCount] = useCounter(0);
  const [fast, setFast] = useCounter(false);
  const next = () => setCount((value) => value + 1);
  return (
    <>
      <style>
        {
          "button{cursor:pointer}button:focus-visible{outline:2px solid #457cde;outline-offset:4px}.bubbles{display:grid;justify-items:center;gap:12px}.drop{animation:merge 1.5s ease-in-out infinite alternate}@keyframes merge{to{transform:translateX(var(--travel))}}.control{cursor:pointer;color:#3660ab;background:#e8f1ff;padding:5px 16px;border-radius:20px}"
        }
      </style>
      <div className="bubbles">
        <svg width="204" height="92" viewBox="-24 0 400 176">
          <defs>
            <filter id="goo">
              <feGaussianBlur stdDeviation="8" />
              <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" />
            </filter>
          </defs>
          <path
            d="M88,168c-44.18,0-80-35.82-80-80S43.82,8,88,8c17.57,0,33.78,5.66,46.97,15.26,12.22,8.9,25.94,16.74,41.03,16.74h0c15.09,0,28.81-7.84,41.03-16.74C230.22,13.66,246.43,8,264,8c44.18,0,80,35.82,80,80s-35.82,80-80,80c-17.57,0-33.78-5.66-46.97-15.26-12.22-8.9-25.94-16.74-41.03-16.74h0c-15.09,0-28.81,7.84-41.03,16.74C121.78,162.34,105.57,168,88,168Z"
            fill="#dfedff"
          />
          <g filter="url(#goo)" fill="#459bfa">
            {[88, 264].map((x, i) => (
              <circle
                key={x}
                className="drop"
                style={{
                  "--travel": i ? "-66px" : "66px",
                  animationDuration: fast ? ".75s" : "1.5s",
                  animationPlayState: count % 2 ? "paused" : "running",
                }}
                cx={x}
                cy="88"
                r="44"
              />
            ))}
          </g>
        </svg>
        <div className="flex gap-2">
          <button className="control" onClick={next}>
            {count % 2 ? "\u7EE7\u7EED" : "\u6682\u505C"}
          </button>
          <button className="control" onClick={() => setFast(!fast)}>
            {fast ? "2×" : "1×"}
          </button>
        </div>
      </div>
    </>
  );
}
