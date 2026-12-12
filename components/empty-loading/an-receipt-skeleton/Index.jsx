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
// https://github.com/codse/animata/blob/7cc1322143c0a0380f8487a8bbfdb6b27b00b29a/animata/loading/receipt.tsx
import React, { useState } from "react";
import { Building, DollarSign } from "lucide-react";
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

const rows = [
  ["拿铁", "$4.50", "50%", 16],
  ["海盐可颂", "$3.00", "75%", 20],
  ["美式", "$3.50", "50%", 16],
  ["蓝莓松饼", "$4.00", "75%", 20],
  ["合计", "$15.00", "60%", 32],
];

export default function Index() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-2.5 text-[#202124]">
      <style>{`
.an-receipt {
 border-bottom-left-radius: 0;
 border-bottom-right-radius: 0;
 mask: linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat,
 conic-gradient(from -45deg at bottom, #000 90deg, transparent 0) bottom / 5% 7px repeat-x;
}
`}</style>
      <div
        className="w-full max-w-[268px]"
        style={{
          filter: "drop-shadow(0 2px 1px rgb(0 0 0 / 0.08)) drop-shadow(0 5px 8px rgb(0 0 0 / 0.06))",
        }}
      >
        <div
          aria-busy={!ready}
          className="flex h-[clamp(192px,55dvh,220px)] w-full max-w-[268px] flex-col rounded-[28px] [corner-shape:squircle] bg-white p-4 an-receipt"
        >
          <div className="flex items-center justify-between border-b border-[#e4e7eb] pb-2">
            <Building size={24} className="text-[#5f6368]" aria-hidden="true" />
            <DollarSign size={24} className="text-[#1a73e8]" aria-hidden="true" />
          </div>
          <div className="my-1 flex flex-1 flex-col justify-evenly">
            {rows.map(([label, value, width, priceWidth], i) => (
              <Reveal
                key={label}
                ready={ready}
                placeholder={
                  <>
                    <span
                      className="h-2 rounded-md bg-[#dfe4eb] motion-safe:animate-pulse"
                      style={{ width, animationDelay: i * 110 + "ms" }}
                    />
                    <span
                      className="h-2 rounded-md bg-[#dfe4eb] motion-safe:animate-pulse"
                      style={{ width: priceWidth, animationDelay: i * 110 + "ms" }}
                    />
                  </>
                }
              >
                <div
                  className={`flex justify-between text-xs tabular-nums ${i === rows.length - 1 ? "font-semibold" : "text-[#4b515b]"}`}
                >
                  <span>{label}</span>
                  <span>{value}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <span className="w-fit rounded-md bg-[#1a73e8] px-2 py-1 text-[13px] leading-none font-semibold text-white">
            Receipt
          </span>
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
