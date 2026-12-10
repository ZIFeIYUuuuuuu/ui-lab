/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
import { useState as useCounter } from "react";
import { clsx as cn } from "clsx";
export const DistortedGlass = ({ className, strength }) => {
  return (
    <>
      <div
        className={cn(
          "absolute inset-x-7 top-9 h-20 overflow-hidden rounded-2xl",
          className,
        )}
      >
        <div className="pointer-events-none absolute bottom-0 z-10 size-full overflow-hidden rounded-b-2xl border border-[#f5f5f51a]">
          <div className="glass-effect size-full" />
        </div>
        <svg>
          <title>Distorted Glass</title>
          <defs>
            <filter id="fractal-noise-glass">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.12 0.12"
                numOctaves="1"
                result="warp"
              />
              <feDisplacementMap
                xChannelSelector="R"
                yChannelSelector="G"
                scale={strength}
                in="SourceGraphic"
                in2="warp"
              />
            </filter>
          </defs>
        </svg>
      </div>

      <style>{`
        .glass-effect {
          background: rgba(0, 0, 0, 0.2);
          background: repeating-radial-gradient(
            circle at 50% 50%,
            rgb(255 255 255 / 0),
            rgba(255, 255, 255, 0.2) 10px,
            rgb(255 255 255) 31px
          );
          filter: url(#fractal-noise-glass);
          background-size: 6px 6px;
          backdrop-filter: url(#fractal-noise-glass);
        }
      `}</style>
    </>
  );
};
export default function Demo() {
  const [count, setCount] = useCounter(0);
  const next = () => setCount((value) => value + 1);
  return (
    <>
      <style>
        {
          "button{cursor:pointer}button:focus-visible{outline:2px solid #457cde;outline-offset:4px}.scene{position:relative;width:288px;height:165px;border-radius:22px;background:repeating-linear-gradient(128deg,#2d64df 0 20px,#e7f1ff 20px 46px,#99bfff 46px 59px);overflow:hidden}.scene button,.control{border-radius:20px;padding:5px 14px;background:#fff;color:#34578c;font-size:13px;box-shadow:0 2px 8px #43669725}.scene button{position:absolute;bottom:9px;right:10px}"
        }
      </style>
      <div className="scene">
        <DistortedGlass strength={count % 2 ? 48 : 16} />
        <button onClick={next}>折射 · {count % 2 ? "\u5F3A" : "\u5F31"}</button>
      </div>
    </>
  );
}
