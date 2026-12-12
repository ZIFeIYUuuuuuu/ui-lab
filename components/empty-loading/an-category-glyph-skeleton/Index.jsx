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
// https://github.com/codse/animata/blob/7cc1322143c0a0380f8487a8bbfdb6b27b00b29a/animata/skeleton/category-glyphs.tsx
import React, { useState } from "react";
import { clsx as cn } from "clsx";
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
const INK = "var(--cg-ink)";
const SOFT = "var(--cg-soft)";
const FAINT = "var(--cg-faint)";
const CAP = "round";
const JOIN = "round";

/** Horizontally centered rounded bar. */
function Bar({ cx, y, w, h = 3.5, r, fill = INK, o, className }) {
  return (
    <rect
      x={cx - w / 2}
      y={y}
      width={w}
      height={h}
      rx={r ?? h / 2}
      fill={fill}
      opacity={o}
      className={className}
    />
  );
}

const GLYPHS = {
  image: (
    <>
      <rect x="14" y="16" width="36" height="32" rx="4" fill="none" stroke={INK} strokeWidth="2.2" />
      <circle
        cx="24.5"
        cy="26"
        r="3.5"
        fill={INK}
        className={cn(
          "cg-motion",
          "motion-safe:group-hover/cg:-translate-y-[2.5px] motion-safe:group-hover/cg:scale-[1.15]",
        )}
      />
      <path
        d="M14 42 L24 31 L31 38 L41 27 L50 36 V48 H14 Z"
        fill={SOFT}
        className={cn("cg-motion", "motion-safe:group-hover/cg:translate-y-px")}
      />
    </>
  ),
  text: (
    <>
      <path
        d="M15 44 L23 18 L31 44"
        fill="none"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap={CAP}
        strokeLinejoin={JOIN}
      />
      <path d="M18 36 H28" stroke={INK} strokeWidth="2.2" strokeLinecap={CAP} />
      <path
        d="M37 22 H49"
        stroke={SOFT}
        strokeWidth="2.2"
        strokeLinecap={CAP}
        className={cn("cg-motion", "cg-text-line", "cg-text-line-1")}
      />
      <path
        d="M37 30 H46"
        stroke={SOFT}
        strokeWidth="2.2"
        strokeLinecap={CAP}
        className={cn("cg-motion", "cg-text-line", "cg-text-line-2")}
      />
      <path
        d="M37 38 H43"
        stroke={FAINT}
        strokeWidth="2.2"
        strokeLinecap={CAP}
        className={cn("cg-motion", "cg-text-line", "cg-text-line-3")}
      />
    </>
  ),
  card: (
    <>
      <rect
        x="20"
        y="16"
        width="32"
        height="24"
        rx="4"
        fill={FAINT}
        className={cn(
          "cg-motion",
          "motion-safe:group-hover/cg:translate-x-[3px] motion-safe:group-hover/cg:-translate-y-[3px]",
        )}
      />
      <rect
        x="16"
        y="20"
        width="32"
        height="24"
        rx="4"
        fill={SOFT}
        className={cn(
          "cg-motion",
          "motion-safe:group-hover/cg:translate-x-[1.5px] motion-safe:group-hover/cg:-translate-y-[1.5px]",
        )}
      />
      <rect x="12" y="24" width="32" height="24" rx="4" fill="none" stroke={INK} strokeWidth="2.2" />
      <Bar cx={28} y={31} w={20} h={3} />
      <Bar cx={28} y={37} w={14} h={2.5} fill={SOFT} />
    </>
  ),
  list: (
    <>
      {[
        [17, 24, INK],
        [27, 18, SOFT],
        [37, 24, SOFT],
        [47, 18, FAINT],
      ].map(([y, w, shade], i) => (
        <g key={y}>
          <circle cx="18" cy={Number(y)} r="3.5" fill="none" stroke={String(shade)} strokeWidth="1.6" />
          <rect
            x="26"
            y={Number(y) - 1.75}
            width={Number(w)}
            height="3.5"
            rx="1.75"
            fill={String(shade)}
            className={cn("cg-motion", "cg-list-bar", i < 2 ? "cg-list-grow" : "cg-list-shrink")}
          />
        </g>
      ))}
    </>
  ),
  graphs: (
    <>
      {[
        [15, 10, SOFT],
        [24, 16, SOFT],
        [33, 22, INK],
        [42, 28, INK],
      ].map(([x, h, shade], i) => (
        <rect
          key={x}
          x={Number(x)}
          y={47 - Number(h)}
          width="7"
          height={Number(h)}
          rx="2"
          fill={String(shade)}
          className={cn("cg-motion", "cg-graph-bar", `cg-graph-bar-${i + 1}`)}
        />
      ))}
      <rect x="12" y="47" width="40" height="2" rx="1" fill={FAINT} />
    </>
  ),
  widget: (
    <>
      <rect x="14" y="14" width="36" height="36" rx="8" fill="none" stroke={INK} strokeWidth="2.2" />
      <circle cx="32" cy="32" r="11" fill="none" stroke={SOFT} strokeWidth="2" />
      <path
        d="M32 32 V24"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap={CAP}
        className={cn("cg-motion", "cg-widget-hour")}
      />
      <path
        d="M32 32 L37 35"
        stroke={SOFT}
        strokeWidth="2"
        strokeLinecap={CAP}
        className={cn("cg-motion", "cg-widget-minute")}
      />
      <circle cx="32" cy="32" r="1.4" fill={INK} />
    </>
  ),
};

const labels = { image: "图像", text: "文字", card: "卡片", list: "列表", graphs: "图表", widget: "时钟" };

export default function Index() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-2.5 text-[#202124]">
      <style>{String.raw`.an-glyphs .cg-motion {
  transform-box: fill-box;
  transform-origin: center;
}

@media (prefers-reduced-motion: no-preference) {
  /* TW v4 utilities use individual transform properties — transition each one */
  .an-glyphs .cg-motion {
    transition:
      translate 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      scale 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      scale-x 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      scale-y 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      rotate 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.5s cubic-bezier(0.22, 1, 0.36, 1),
      fill 0.5s ease,
      opacity 0.5s ease;
  }
}

@media (prefers-reduced-motion: reduce) {
  .an-glyphs .cg-motion {
    transition: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .an-glyphs .cg-text-line {
    transform-origin: left center;
  }
  .an-glyphs .group\/cg:hover .cg-text-line-1 {
    transform: scaleX(1.25);
  }
  .an-glyphs .group\/cg:hover .cg-text-line-2 {
    transform: scaleX(1.5);
    transition-delay: 60ms;
  }
  .an-glyphs .group\/cg:hover .cg-text-line-3 {
    transform: scaleX(1.8);
    transition-delay: 120ms;
  }

  .an-glyphs .cg-list-bar {
    transform-origin: left center;
  }
  .an-glyphs .group\/cg:hover .cg-list-grow {
    transform: scaleX(1.3);
  }
  .an-glyphs .group\/cg:hover .cg-list-shrink {
    transform: scaleX(0.7);
  }

  .an-glyphs .cg-graph-bar {
    transform-origin: center bottom;
  }
  .an-glyphs .group\/cg:hover .cg-graph-bar {
    transform: scaleY(1.18);
  }
  .an-glyphs .group\/cg:hover .cg-graph-bar-2 {
    transition-delay: 50ms;
  }
  .an-glyphs .group\/cg:hover .cg-graph-bar-3 {
    transition-delay: 100ms;
  }
  .an-glyphs .group\/cg:hover .cg-graph-bar-4 {
    transition-delay: 150ms;
  }

  .an-glyphs .cg-widget-hour {
    transform-origin: center bottom;
  }
  .an-glyphs .cg-widget-minute {
    transform-origin: 0% 0%;
  }
  .an-glyphs .group\/cg:hover .cg-widget-hour {
    transform: rotate(30deg);
  }
  .an-glyphs .group\/cg:hover .cg-widget-minute {
    transform: rotate(60deg);
  }
}
`}</style>
      <div
        aria-busy={!ready}
        className="flex h-[clamp(192px,55dvh,220px)] w-full max-w-[268px] flex-col rounded-[28px] [corner-shape:squircle] bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] an-glyphs"
      >
        <div className="grid h-full grid-cols-3 gap-2">
          {Object.entries(labels).map(([key, label], i) => (
            <div
              key={key}
              className={`flex flex-col items-center justify-center rounded-xl bg-[#f8f9fa] transition-colors ${ready ? "group/cg hover:bg-[#e9f1ff]" : ""}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className={`size-12 ${ready ? "[--cg-ink:#175ab5] [--cg-soft:#659ded] [--cg-faint:#c7ddfc]" : "[--cg-ink:#97a3b3] [--cg-soft:#b9c4d3] [--cg-faint:#dfe4eb] motion-safe:animate-pulse"}`}
                style={{ animationDelay: i * 140 + "ms" }}
              >
                {GLYPHS[key]}
              </svg>
              <Reveal
                ready={ready}
                placeholder={
                  <span
                    className="h-1.5 w-6 rounded-full bg-[#dfe4eb] motion-safe:animate-pulse"
                    style={{ animationDelay: i * 140 + "ms" }}
                  />
                }
              >
                <span className="block text-xs">{label}</span>
              </Reveal>
            </div>
          ))}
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
