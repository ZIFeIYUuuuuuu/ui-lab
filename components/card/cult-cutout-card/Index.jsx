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
const CORNER_PATH = "M0 200C155.996 199.961 200.029 156.308 200 0V200H0Z";
export function CutoutCorner({
  className,
  size = 32,
  viewBox = "0 0 200 200",
  ...props
}) {
  return (
    <>
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: decorative corner mask; hidden from AT via aria-hidden */}
      <svg
        aria-hidden
        className={cn(className)}
        data-slot="cutout-corner"
        height={size}
        viewBox={viewBox}
        width={size}
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <path d={CORNER_PATH} fill="currentColor" />
      </svg>
    </>
  );
}
export default function Demo() {
  const [count, setCount] = useCounter(0);
  const next = () => setCount((value) => value + 1);
  return (
    <>
      <style>
        {
          "button{cursor:pointer}button:focus-visible{outline:2px solid #457cde;outline-offset:4px}.art{position:relative;width:274px;height:168px;border-radius:24px; background:repeating-radial-gradient(ellipse at 85% 125%,#31396e 0 14px,#989be4 15px 27px,#dae0fb 28px 38px);overflow:hidden}.art strong{position:absolute;top:16px;left:18px;color:white;background:#31396e;padding:5px 12px;border-radius:20px}.action{position:absolute;bottom:0;right:0;background:#f8f9fa;border-radius:24px 0 0;width:55px;height:55px;display:grid;place-items:end}.action button{background:#343c76;border-radius:50%;width:43px;height:43px;color:white;font-size:24px}.corner{position:absolute;color:#f8f9fa}"
        }
      </style>
      <div className="art">
        <strong>潮汐习作</strong>
        <div className="action">
          <CutoutCorner size={18} className="corner -left-[18px] bottom-0" />
          <CutoutCorner size={18} className="corner right-0 -top-[18px]" />
          <button
            aria-label="收藏画幅"
            aria-pressed={!!(count % 2)}
            onClick={next}
          >
            {count % 2 ? "\u2713" : "+"}
          </button>
        </div>
      </div>
    </>
  );
}
