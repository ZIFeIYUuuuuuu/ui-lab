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
import React from "react";
import { useState } from "react";

import { Check, CirclePause, Eye, TriangleAlert } from "lucide-react";
import { useRef as useRef2 } from "react";

var EYES = {
  blocked: [17, 17, -1, 5, 11.5],
  done: [29, 29, 0, -4, 12.5],
  idle: [30, 30, -1.5, -3, 11.5],
  listening: [36, 36, 0, -10, 14],
  paused: [30, 30, -1.5, -3, 11.5],
  review: [29, 31, 4, -3, 11.5],
  speaking: [30, 30, 0, -3, 11.5],
  thinking: [21, 26, 4, -8, 11.5],
};
var FOLLOWS_POINTER = /* @__PURE__ */ new Set([
  "idle",
  "listening",
  "speaking",
]);

var FACE_STYLES = `
.sui-agent-orb-face,
.sui-agent-orb-face-acting {
  position: relative;
  display: inline-grid;
  width: fit-content;
}
.sui-agent-orb-face {
  line-height: 0;
  isolation: isolate;
}
.sui-agent-orb {
  --sui-agent-orb-speed: 16s;
  --sui-agent-orb-halo: oklch(72% 0.2 350 / 0.28);
  position: relative;
  display: block;
  width: var(--sui-agent-orb-size);
  height: var(--sui-agent-orb-size);
  border-radius: 9999px;
  box-shadow: 0 0 calc(var(--sui-agent-orb-size) * 0.22) var(--sui-agent-orb-halo);
  transition: box-shadow 400ms ease-out;
}
.sui-agent-orb-body {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: oklch(72% 0.09 350);
  border-radius: 9999px;
  box-shadow:
    inset 0 0 0 1px oklch(100% 0 0 / 0.16),
    inset 0 calc(var(--sui-agent-orb-size) * -0.06) calc(var(--sui-agent-orb-size) * 0.12)
    oklch(30% 0.1 350 / 0.35);
  isolation: isolate;
  clip-path: circle(50% at 50% 50%);
  transform: translateZ(0);
}
.sui-agent-orb[data-motion="speaking"] {
  --sui-agent-orb-speed: 7s;
  --sui-agent-orb-halo: oklch(74% 0.2 350 / 0.4);
}
.sui-agent-orb[data-motion="thinking"] {
  --sui-agent-orb-speed: 2.8s;
  --sui-agent-orb-halo: oklch(68% 0.16 338 / 0.38);
}
.sui-agent-orb-layer {
  position: absolute;
  inset: -30%;
  border-radius: 9999px;
  filter: blur(calc(var(--sui-agent-orb-size) * 0.09));
}
.sui-agent-orb-layer-1 {
  background: conic-gradient(
    from 20deg,
    oklch(62% 0.23 350),
    transparent 28%,
    oklch(72% 0.2 350) 48%,
    transparent 72%,
    oklch(62% 0.23 350)
  );
}
.sui-agent-orb-layer-2 {
  background: conic-gradient(
    from 200deg,
    oklch(65% 0.15 325 / 0.85),
    transparent 30%,
    oklch(70% 0.2 354) 55%,
    transparent 80%
  );
  mix-blend-mode: soft-light;
}
.sui-agent-orb-layer-3 {
  inset: 10%;
  background: radial-gradient(
    circle at 45% 60%,
    oklch(80% 0.15 350 / 0.9),
    transparent 60%
  );
}
.sui-agent-orb-sheen {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 32% 24%,
    oklch(100% 0 0 / 0.45),
    transparent 42%
  );
  border-radius: 9999px;
}
.sui-agent-orb-face-eyes {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: oklch(97% 0.02 350);
  pointer-events: none;
  filter: drop-shadow(0 1px 2px oklch(25% 0.08 340 / 0.68))
    drop-shadow(0 0 3px oklch(95% 0.03 350 / 0.28));
}
.sui-agent-orb-face[data-pose="listening"] .sui-agent-orb-face-eyes {
  color: oklch(98% 0.02 344);
}
.sui-agent-orb-face-gaze {
  transform: translate(var(--gaze-x, 0%), var(--gaze-y, 0%));
  transform-origin: 50% 48%;
  transform-box: view-box;
}
.sui-agent-orb-face-gaze g {
  transition: transform 220ms ease-out;
}
.sui-agent-orb-face-gaze rect {
  transition:
    y 220ms ease-out,
    height 220ms ease-out,
    x 220ms ease-out;
}
.sui-agent-orb-cue {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: calc(100% - 10px);
  z-index: 1;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  color: var(--color-foreground);
  pointer-events: none;
  background: var(--color-popover);
  border-radius: 8px;
  box-shadow:
    0 0 0 1px oklch(0% 0 0 / 0.08),
    0 4px 12px oklch(0% 0 0 / 0.08);
}
.sui-agent-orb-cue::before {
  position: absolute;
  inset-block-end: 0;
  inset-inline-start: -4px;
  width: 10px;
  height: 8px;
  content: "";
  background: inherit;
  clip-path: polygon(31% 0, 100% 0, 100% 63%, 0 100%);
}
.sui-agent-orb-cue-wave {
  width: 64px;
  height: auto;
  aspect-ratio: 1.86;
}
.sui-agent-orb-cue-wave svg {
  width: 78%;
  height: 66%;
}
.sui-agent-orb-cue[data-tone="blocked"] {
  color: oklch(62% 0.2 30);
}
.sui-agent-orb-cue[data-tone="done"] {
  color: oklch(60% 0.15 150);
}
@media (prefers-reduced-motion: no-preference) {
  .sui-agent-orb-layer-1 {
    animation: sui-agent-orb-spin var(--sui-agent-orb-speed) linear infinite;
  }
  .sui-agent-orb-layer-2 {
    animation: sui-agent-orb-spin calc(var(--sui-agent-orb-speed) * 1.4) linear infinite reverse;
  }
  .sui-agent-orb[data-motion="thinking"] {
    animation: sui-agent-orb-breathe 1.4s ease-in-out infinite;
  }
  .sui-agent-orb-face-acting[data-pose="idle"] .sui-agent-orb-face-gaze {
    animation: sui-agent-orb-blink 6.8s ease-in-out infinite;
  }
  .sui-agent-orb-face-acting[data-pose="listening"] {
    animation: sui-agent-orb-attend 420ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .sui-agent-orb-face-acting[data-pose="thinking"] {
    animation: sui-agent-orb-ponder 460ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .sui-agent-orb-face-acting[data-pose="blocked"] {
    animation: sui-agent-orb-recoil 480ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .sui-agent-orb-face-acting[data-pose="done"] {
    animation: sui-agent-orb-settle 510ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .sui-agent-orb-cue {
    animation: sui-agent-orb-cue-in 210ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
}
@keyframes sui-agent-orb-spin {
  to {
    rotate: 360deg;
  }
}
@keyframes sui-agent-orb-breathe {
  50% {
    scale: 1.035;
  }
}
@keyframes sui-agent-orb-blink {
  0%,
  43%,
  47%,
  100% {
    scale: 1 1;
  }
  45% {
    scale: 1 0.12;
  }
}
@keyframes sui-agent-orb-attend {
  38% {
    transform: translate(2%, -2%) rotate(7deg) scale(0.98, 1.04);
  }
}
@keyframes sui-agent-orb-ponder {
  38% {
    transform: rotate(-8deg) scale(0.98, 1.035);
  }
}
@keyframes sui-agent-orb-recoil {
  22% {
    transform: translate(-5%, -2%) rotate(-9deg) scale(1.02, 1.06);
  }
  55% {
    transform: translateX(1%) scale(1.06, 0.94);
  }
}
@keyframes sui-agent-orb-settle {
  25% {
    transform: translateY(2%) scale(1.08, 0.94);
  }
  57% {
    transform: translateY(-6%) scale(0.97, 1.05);
  }
}
@keyframes sui-agent-orb-cue-in {
  from {
    opacity: 0;
    transform: translate(-3px, 2px) scale(0.92);
  }
}
`;

function Orb({ pose, size }) {
  const motion = pose === "thinking" || pose === "speaking" ? pose : "idle";
  return (
    <span
      className="sui-agent-orb"
      data-motion={motion}
      style={{
        "--sui-agent-orb-size": typeof size === "number" ? `${size}px` : size,
      }}
    >
      {/* Clipped with clip-path: WebKit ignores overflow + border-radius on
       blurred, animated children, which leaked the layers as a square. */}
      <span className="sui-agent-orb-body" data-siri-orb-clip="">
        <span className="sui-agent-orb-layer sui-agent-orb-layer-1" />
        <span className="sui-agent-orb-layer sui-agent-orb-layer-2" />
        <span className="sui-agent-orb-layer sui-agent-orb-layer-3" />
        <span className="sui-agent-orb-sheen" />
      </span>
    </span>
  );
}

import { useEffect, useRef } from "react";

var FLAT_LINE = "M1 13H51";
var BINS = 16;
var MIN_PEAK = 4e-3;
function syntheticSpeech(out, t) {
  const syllable = Math.max(0, Math.sin(t * Math.PI * 9));
  const phrase = 0.55 + 0.45 * Math.sin(t * Math.PI * 1.3);
  const level = 0.32 * syllable * phrase;
  for (let i = 0; i < out.length; i += 1) {
    const x = i / out.length;
    out[i] =
      level *
      (Math.sin(Math.PI * 2 * (3 * x + t * 2.1)) +
        0.5 * Math.sin(Math.PI * 2 * (7 * x - t * 3.7)) +
        0.25 * Math.sin(Math.PI * 2 * (13 * x + t * 5.3)));
  }
  return out;
}
function speechTrace(samples) {
  if (samples.length < BINS * 2) {
    return FLAT_LINE;
  }
  const points = [[1, 13]];
  let peak = 0;
  for (let bin = 0; bin < BINS; bin += 1) {
    const start = Math.floor((bin * samples.length) / BINS);
    const end = Math.floor(((bin + 1) * samples.length) / BINS);
    let low = start;
    let high = start;
    for (let i = start + 1; i < end; i += 1) {
      if ((samples[i] ?? 0) < (samples[low] ?? 0)) {
        low = i;
      }
      if ((samples[i] ?? 0) > (samples[high] ?? 0)) {
        high = i;
      }
    }
    const taper = Math.min(1, (bin + 1) / 3, (BINS - bin) / 3);
    const ordered = [Math.min(low, high), Math.max(low, high)];
    for (const [step, index] of ordered.entries()) {
      const amplitude = samples[index] ?? 0;
      peak = Math.max(peak, Math.abs(amplitude));
      const offset = Math.max(-9.4, Math.min(9.4, amplitude * 25)) * taper;
      points.push([
        1 + ((bin * 2 + step + 1) * 50) / (BINS * 2 + 1),
        13 - offset,
      ]);
    }
  }
  if (peak < MIN_PEAK) {
    return FLAT_LINE;
  }
  points.push([51, 13]);
  let path = "M1 13";
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    path += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  return `${path}L51 13`;
}

var FPS = 30;
var SAMPLES = 512;
function SpeechCue({ reducedMotion }) {
  const path = useRef(null);
  useEffect(() => {
    if (reducedMotion) {
      path.current?.setAttribute("d", FLAT_LINE);
      return;
    }
    const samples = new Float32Array(SAMPLES);
    const start = performance.now();
    let frame = 0;
    let last = Number.NEGATIVE_INFINITY;
    const tick = (now) => {
      if (now - last >= 1e3 / FPS) {
        last = now;
        syntheticSpeech(samples, (now - start) / 1e3);
        path.current?.setAttribute("d", speechTrace(samples));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);
  return (
    <span className="sui-agent-orb-cue sui-agent-orb-cue-wave">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 52 26">
        <path
          d={FLAT_LINE}
          fill="none"
          ref={path}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.65"
        />
      </svg>
    </span>
  );
}

import { useEffect as useEffect2 } from "react";
var SETTLED = 0.04;
function usePointerGaze(root, active, strength = 1) {
  useEffect2(() => {
    const element = root.current;
    if (!(active && element)) {
      return;
    }
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    let frame = 0;
    let last = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let cursor = null;
    const write = () => {
      element.style.setProperty("--gaze-x", `${x.toFixed(2)}%`);
      element.style.setProperty("--gaze-y", `${y.toFixed(2)}%`);
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      x = 0;
      y = 0;
      targetX = 0;
      targetY = 0;
      element.style.removeProperty("--gaze-x");
      element.style.removeProperty("--gaze-y");
    };
    const step = (time) => {
      frame = 0;
      const elapsed = Math.min(time - (last || time - 16), 46);
      const weight = 1 - Math.exp(-elapsed / (cursor ? 57 : 112));
      last = time;
      x += (targetX - x) * weight;
      y += (targetY - y) * weight;
      if (Math.abs(x - targetX) + Math.abs(y - targetY) < SETTLED) {
        x = targetX;
        y = targetY;
        last = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
      write();
    };
    const aim = () => {
      if (reducedMotion.matches || !finePointer.matches || document.hidden) {
        reset();
        return;
      }
      const box = element.getBoundingClientRect();
      const dx = cursor ? cursor.x - box.left - box.width / 2 : 0;
      const dy = cursor ? cursor.y - box.top - box.height / 2 : 0;
      const distance = Math.hypot(dx, dy, Math.max(39, box.width * 0.51));
      targetX = (14 * strength * dx) / distance;
      targetY = (10.2 * strength * dy) / distance;
      if (!frame && Math.abs(x - targetX) + Math.abs(y - targetY) >= SETTLED) {
        frame = requestAnimationFrame(step);
      }
    };
    const leave = () => {
      cursor = null;
      aim();
    };
    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "mouse") {
          cursor = { x: event.clientX, y: event.clientY };
          aim();
        }
      },
      options,
    );
    document.documentElement.addEventListener("pointerleave", leave, options);
    window.addEventListener("blur", leave, options);
    window.addEventListener("scroll", aim, { ...options, capture: true });
    window.addEventListener("resize", aim, options);
    reducedMotion.addEventListener("change", aim, options);
    finePointer.addEventListener("change", aim, options);
    document.addEventListener("visibilitychange", leave, options);
    return () => {
      controller.abort();
      reset();
    };
  }, [active, root, strength]);
}

var cn = (...args) =>
  args
    .flatMap((a) =>
      typeof a === "string" ? [a] : Object.keys(a || {}).filter((k) => a[k]),
    )
    .join(" ");
var CUES = {
  blocked: TriangleAlert,
  done: Check,
  paused: CirclePause,
  review: Eye,
};
function Eyes({ pose }) {
  const [left, right, x, y, spacing] = EYES[pose];
  return (
    <g transform={`translate(${x} ${y})`}>
      {[left, right].map((height, index) => {
        const center = 50 + (index === 0 ? -spacing : spacing);
        if (pose === "done") {
          return (
            <path
              d={`M${center - 5} 50 Q${center} 36 ${center + 5} 50`}
              fill="none"
              key={center}
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="7"
            />
          );
        }
        return (
          <rect
            fill="currentColor"
            height={height}
            key={center}
            rx="5"
            width="10"
            x={center - 5}
            y={48 - height / 2}
          />
        );
      })}
    </g>
  );
}
function Face({
  ariaLabel,
  className,
  gaze = true,
  pose,
  reducedMotion,
  size,
}) {
  const root = useRef2(null);
  usePointerGaze(
    root,
    gaze && !reducedMotion && FOLLOWS_POINTER.has(pose),
    pose === "speaking" ? 0.68 : 1,
  );
  const Cue = pose in CUES ? CUES[pose] : null;
  return (
    <span
      aria-hidden={ariaLabel ? void 0 : true}
      aria-label={ariaLabel}
      className={cn("sui-agent-orb-face", className)}
      data-pose={pose}
      ref={root}
      role="img"
    >
      {/* biome-ignore lint/suspicious/noUnknownAttribute: React 19 hoists styles with precedence. */}
      <style href="smoothui-agent-orb-face" precedence="default">
        {FACE_STYLES}
      </style>
      {/* Keyed by pose so each change replays its gesture. */}
      <span className="sui-agent-orb-face-acting" data-pose={pose} key={pose}>
        <Orb pose={pose} size={size} />
        <svg
          aria-hidden="true"
          className="sui-agent-orb-face-eyes"
          focusable="false"
          viewBox="0 0 100 100"
        >
          <g className="sui-agent-orb-face-gaze">
            <Eyes pose={pose} />
          </g>
        </svg>
      </span>
      {pose === "speaking" ? <SpeechCue reducedMotion={reducedMotion} /> : null}
      {Cue ? (
        <span className="sui-agent-orb-cue" data-tone={pose}>
          <Cue aria-hidden="true" size={16} />
        </span>
      ) : null}
    </span>
  );
}

function Demo() {
  const [n, set] = useState(0);
  return (
    <button
      onClick={() => set((n + 1) % 3)}
      className="grid justify-items-center gap-2 text-sm text-slate-600"
    >
      <Face
        size={150}
        reducedMotion={false}
        pose={["listening", "done", "thinking"][n]}
      />
      {["\u503E\u542C", "\u5F00\u5FC3", "\u601D\u8003"][n]}
    </button>
  );
}
export { Demo as default };
