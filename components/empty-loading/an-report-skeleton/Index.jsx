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
// https://github.com/codse/animata/blob/7cc1322143c0a0380f8487a8bbfdb6b27b00b29a/animata/loading/report.tsx
import React, { useState } from "react";

function Reveal({ ready, placeholder, children }) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-between transition-opacity duration-300 motion-reduce:transition-none"
        style={{ opacity: ready ? 0 : 1 }}
      >
        {placeholder}
      </div>
      <div
        aria-hidden={!ready}
        className="transition-opacity duration-300 aria-hidden:select-none aria-hidden:opacity-0 motion-reduce:transition-none"
      >
        {children}
      </div>
    </div>
  );
}

const counts = [320, 640, 470, 820, 610, 930];
const peak = Math.max(...counts);
const total = counts.reduce((sum, n) => sum + n, 0);

export default function Index() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-2.5 text-[#202124]">
      <div
        aria-busy={!ready}
        className="flex h-[clamp(192px,55dvh,220px)] w-full max-w-[268px] flex-col rounded-[28px] [corner-shape:squircle] bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] "
      >
        <div className="flex items-center justify-between border-b border-[#e4e7eb] pb-2">
          <span className="text-[15px] leading-none font-semibold">Report</span>
          <span className="rounded-md bg-[#1a73e8] px-2 py-1 text-[13px] leading-none font-semibold text-white">
            CSV
          </span>
        </div>
        <div className="mt-1 flex flex-1 flex-col justify-evenly text-xs tabular-nums">
          {counts.map((n, i) => (
            <div key={i} className="relative flex h-4 items-center justify-between">
              <span
                aria-hidden={!ready}
                className="transition-opacity aria-hidden:opacity-0 motion-reduce:transition-none"
              >
                {i + 1}月
              </span>
              <span
                className={`absolute h-2 rounded-md transition-[width,left,background-color] duration-500 motion-reduce:transition-none ${ready ? "left-8 bg-[#1a73e8]" : "left-0 bg-[#dfe4eb] motion-safe:animate-pulse"}`}
                style={{
                  width: ready ? `calc((100% - 64px) * ${n / peak})` : "100%",
                  animationDelay: i * 100 + "ms",
                }}
              />
              <span
                aria-hidden={!ready}
                className="transition-opacity aria-hidden:opacity-0 motion-reduce:transition-none"
              >
                {n}
              </span>
            </div>
          ))}
          <Reveal
            ready={ready}
            placeholder={<span className="h-2 w-1/2 rounded-md bg-[#dfe4eb] motion-safe:animate-pulse" />}
          >
            <strong>上半年阅读量 · {total} 次</strong>
          </Reveal>
        </div>
      </div>
      <div
        role="group"
        aria-label="加载状态"
        className="flex rounded-full border border-[#dadce0] bg-white p-0.5"
      >
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={ready === value}
            onClick={() => setReady(value)}
            className="h-7 cursor-pointer rounded-full px-4 text-xs font-medium text-[#5f6368] transition-colors hover:bg-[#e9eef6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8] aria-pressed:bg-[#1a73e8] aria-pressed:text-white motion-reduce:transition-none"
          >
            {value ? "已加载" : "加载中"}
          </button>
        ))}
      </div>
    </div>
  );
}
