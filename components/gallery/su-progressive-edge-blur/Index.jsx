/*
MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import React, { useRef, useId } from "react";
import { Play, ChevronRight, ChevronLeft } from "lucide-react";

import { cn } from "../../_shared/cn.js";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
const DEFAULT_LAYERS = 6;
const DEFAULT_BLUR = 24;
const DEFAULT_INTENSITY = 1;
const MIN_LAYERS = 2;
const MAX_LAYERS = 12;
const FULL_PERCENT = 100;
const STOPS_PER_LAYER = 3;
const FADE_MS = 250;
const ENTER_EASING = "cubic-bezier(.23, 1, .32, 1)";
const TRANSPARENT = "rgba(0, 0, 0, 0)";
const OPAQUE = "rgb(0, 0, 0)";
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const buildMask = (direction, index, layers) => {
  const step = FULL_PERCENT / layers;
  const start = index * step;
  const rampIn = (index + 1) * step;
  const rampOut = (index + STOPS_PER_LAYER - 1) * step;
  const end = (index + STOPS_PER_LAYER) * step;
  const stops = `${TRANSPARENT} ${start}%, ${OPAQUE} ${rampIn}%, ${OPAQUE} ${rampOut}%, ${TRANSPARENT} ${end}%`;
  if (direction === "radial") {
    return `radial-gradient(circle at center, ${stops})`;
  }
  return `linear-gradient(to ${direction}, ${stops})`;
};
const ProgressiveBlur = ({
  blur = DEFAULT_BLUR,
  children,
  className,
  direction = "bottom",
  fadeIn = true,
  intensity = DEFAULT_INTENSITY,
  layers = DEFAULT_LAYERS,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const layerCount = Math.max(MIN_LAYERS, Math.min(MAX_LAYERS, Math.round(layers)));
  const opacity = clamp01(intensity);
  const shouldFade = fadeIn && !shouldReduceMotion;
  const isVisible = hasMounted || !shouldFade;
  const layerIds = Array.from({ length: layerCount }, (_, index) => `layer-${index.toString()}`);
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: shouldFade ? `opacity ${FADE_MS}ms ${ENTER_EASING}` : void 0,
        }}
      >
        {layerIds.map((layerId, index) => {
          const layerBlur = blur / 2 ** (layerCount - 1 - index);
          const mask = buildMask(direction, index, layerCount);
          const style = {
            backdropFilter: `blur(${layerBlur}px)`,
            inset: 0,
            maskImage: mask,
            opacity,
            position: "absolute",
            WebkitBackdropFilter: `blur(${layerBlur}px)`,
            WebkitMaskImage: mask,
            zIndex: index,
          };
          return <div key={layerId} style={style} />;
        })}
      </div>

      {children ? (
        <div className="pointer-events-auto relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
};
export { ProgressiveBlur };

const reels = [
  ["近地轨道", "#182451", "#3582e1", "#f5faff"],
  ["锈红星云", "#391335", "#cb5332", "#ffd490"],
  ["冰川卫星", "#092634", "#17a691", "#c2ffff"],
  ["紫色引力", "#201350", "#8e55d4", "#ffc3ea"],
  ["黄昏地平线", "#321e38", "#eb9853", "#ffffcc"],
];

function Planet({ index }) {
  const id = useId();
  const [name, shadow, sky, light] = reels[index];
  const x = 185 + index * 9,
    y = 137 - index * 9;
  return (
    <article
      className="relative h-full shrink-0 snap-start overflow-hidden rounded-xl bg-black"
      style={{ width: "62%" }}
    >
      <svg
        className="size-full"
        viewBox="0 0 360 226"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={id + "sky"} cx="70%" cy="60%" r="69%">
            <stop stopColor={sky} />
            <stop offset=".62" stopColor={shadow} />
            <stop offset="1" stopColor="#070917" />
          </radialGradient>
          <radialGradient id={id + "core"} cx="32%" cy="70%" r="77%">
            <stop stopColor="#060913" />
            <stop offset=".61" stopColor={shadow} />
            <stop offset=".9" stopColor={sky} />
            <stop offset="1" stopColor={light} />
          </radialGradient>
        </defs>
        <rect width="360" height="226" fill={"url(#" + id + "sky)"} />
        {Array.from({ length: 180 }, (_, k) => (
          <circle
            key={k}
            cx={(k * 139.23) % 360}
            cy={(k * k * 23.61) % 226}
            r={k % 10 === 0 ? 1 : 0.48}
            fill="white"
            opacity={0.3 + (k % 6) / 10}
          />
        ))}
        <g transform={"rotate(" + (-28 + index * 14) + " " + x + " " + y + ")"}>
          {[124, 131, 134, 139, 152, 175].map((r) => (
            <ellipse
              key={r}
              cx={x}
              cy={y}
              rx={r}
              ry={r * 0.2}
              stroke={light}
              fill="none"
              opacity=".55"
            />
          ))}
          <circle cx={x} cy={y} r={76 - index * 3} fill={"url(#" + id + "core)"} />
          {[124, 131, 134, 139, 152, 175].map((r) => (
            <path
              key={r}
              d={`M${x - r} ${y}a${r} ${r * 0.2} 0 0 0 ${2 * r} 0`}
              strokeWidth={r === 134 ? 5 : 1}
              stroke={light}
              fill="none"
              opacity=".56"
            />
          ))}
          <circle cx={x - 99} cy={y - 55} r={9 + index} fill={"url(#" + id + "core)"} />
        </g>
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4 pt-8 text-sm font-medium text-white"
        style={{ background: "linear-gradient(transparent, #000b)" }}
      >
        <Play size={13} fill="currentColor" />
        {name}
      </div>
    </article>
  );
}

export default function Index() {
  const [direction, setDirection] = useState("right");
  const [blur, setBlur] = useState(16);
  const ref = useRef(null);
  const reduce = useReducedMotion();
  function step(delta) {
    const el = ref.current;
    const width = el.children[1].offsetLeft - el.children[0].offsetLeft;
    const end = el.scrollWidth - el.clientWidth;
    const left =
      delta === 1 && el.scrollLeft >= end - 1
        ? 0
        : delta === -1 && el.scrollLeft <= 1
          ? end
          : el.scrollLeft + delta * width;
    el.scrollTo({ left, behavior: reduce ? "instant" : "smooth" });
  }
  return (
    <section className="w-full" style={{ maxWidth: "620px" }}>
      <div
        className="relative isolate overflow-hidden rounded-xl"
        style={{ height: "clamp(124px,59vh,242px)" }}
      >
        <div
          ref={ref}
          tabIndex={0}
          aria-label="星球短片"
          className="relative flex h-full snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none]"
          style={{ overscrollBehaviorX: "contain" }}
        >
          {reels.map(([name], i) => (
            <Planet key={name} index={i} />
          ))}
        </div>
        <ProgressiveBlur direction={direction} blur={blur} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <select
          aria-label="模糊位置"
          value={direction}
          onChange={(e) => setDirection(e.target.value)}
          className="h-9 cursor-pointer rounded-full border bg-white px-3"
          style={{ borderColor: "#dadce0" }}
        >
          {Object.entries({
            right: "右侧",
            left: "左侧",
            top: "顶部",
            bottom: "底部",
            radial: "四周",
          }).map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2">
          强度
          <input
            className="cursor-pointer accent-[#1a73e8]"
            style={{ width: "clamp(60px,18vw,152px)" }}
            type="range"
            min={0}
            max={32}
            value={blur}
            onChange={(e) => setBlur(+e.target.value)}
          />
          <span className="w-9 text-xs text-[#5f6368] tabular-nums">{blur}px</span>
        </label>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <button
              type="button"
              key={d}
              aria-label={d === 1 ? "下一张" : "上一张"}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#1a73e8] text-white hover:bg-[#1765cc]"
              onClick={() => step(d)}
            >
              {d === 1 ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
