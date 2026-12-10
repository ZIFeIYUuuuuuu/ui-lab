/* MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { useId } from "react";
import { cn } from "../../_shared/cn.js";
function FoldedCard({ className, style, ...props }) {
  return (
    <div
      className={cn("relative mx-auto max-w-sm", className)}
      data-slot="folded-card"
      style={{ clipPath: void 0, ...style }}
      {...props}
    />
  );
}
function FoldedCardFold({ className, ...props }) {
  const gradientId = useId().replaceAll(":", "");
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-0 right-0 z-30 h-10 w-10",
        className,
      )}
      data-slot="folded-card-fold"
      {...props}
    >
      <svg
        aria-hidden="true"
        className="h-full w-full"
        fill="none"
        focusable="false"
        viewBox="0 0 40 40"
      >
        <defs>
          <linearGradient id={gradientId} x1="100%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="var(--card)" />
            <stop offset="40%" stopColor="var(--muted)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <path d="M0 0 L40 40 L40 0 Z" fill={`url(#${gradientId})`} />
        <line
          stroke="var(--border)"
          strokeWidth="1"
          x1="0"
          x2="40"
          y1="0"
          y2="40"
        />
        <path
          d="M36 18 L36 4 L22 4"
          fill="none"
          stroke="var(--border)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1"
        />
      </svg>
      <div className="absolute inset-0 border-b border-l bg-muted" />
    </div>
  );
}
import * as React from "react";
export default function Demo() {
  const [pin, setPin] = React.useState(false),
    [hover, setHover] = React.useState(false);
  const open = pin || hover;
  return (
    <button
      aria-expanded={open}
      className="relative w-72 text-left drop-shadow-md"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => setPin(!pin)}
    >
      <FoldedCard
        className="h-40 bg-white p-6"
        style={{
          clipPath:
            "polygon(0 8px,8px 0,calc(100% - " +
            (open ? 60 : 36) +
            "px) 0,100% " +
            (open ? 60 : 36) +
            "px,100% 100%,0 100%)",
          transition: "clip-path .3s",
        }}
      >
        <small className="text-indigo-600">设计手记</small>
        <h3 className="mt-3 text-xl font-semibold">纸张与光影</h3>
        <p className="mt-2 text-sm text-slate-500">
          {open
            ? "\u5DF2\u5C55\u5F00 \xB7 \u6298\u9875\u6CE8\u91CA"
            : "\u5C55\u5F00\u6298\u89D2\u67E5\u770B\u6CE8\u91CA"}
        </p>
        <FoldedCardFold
          style={{
            width: open ? 60 : 36,
            height: open ? 60 : 36,
            transition: "all .3s",
            background: "linear-gradient(45deg,#c1c9db,#f3f5fd 54%,white)",
            boxShadow: "-2px 3px 6px #26365432",
          }}
        />
      </FoldedCard>
    </button>
  );
}
