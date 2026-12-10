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
import React from "react";
import { useState } from "react";
function SwapTextCard({ initialText, finalText }) {
  const [active, set] = useState(false);
  return (
    <div
      role="button"
      aria-pressed={active}
      onClick={() => set(!active)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          set(!active);
        }
      }}
      tabIndex={0}
      className="group/swap flex h-48 w-[420px] max-w-full flex-col justify-between rounded-4xl [corner-shape:squircle] bg-[#eeeaff] p-6 outline-none shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] focus-visible:ring-2 focus-visible:ring-[#ffcc00] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-12px_rgb(0_0_0/0.6)]"
    >
      <h5 className="text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
        Animata
      </h5>
      {/* A fixed window at the foot of the card: the title slides up out of it as the description
       slides up into it. */}
      <div className="h-32 overflow-hidden">
        <div
          style={active ? { translate: "0 -8rem" } : void 0}
          className="flex flex-col transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/swap:-translate-y-32 group-focus-visible/swap:-translate-y-32 motion-reduce:transition-none"
        >
          <p className="flex h-32 shrink-0 items-end text-lg font-semibold leading-tight text-foreground">
            {initialText}
          </p>
          <p className="flex h-32 shrink-0 items-end text-[15px] leading-snug text-muted-foreground">
            {finalText}
          </p>
        </div>
      </div>
    </div>
  );
}

function Demo() {
  return (
    <SwapTextCard
      initialText="给文字留一点呼吸空间。"
      finalText="将说明藏在标题下方。指针停留时，标题向上移出，详细文字随即进入同一个阅读位置。"
    />
  );
}
export { Demo as default };
