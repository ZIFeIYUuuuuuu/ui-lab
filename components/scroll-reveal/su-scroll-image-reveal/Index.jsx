import React from "react";
/*MIT License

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
// adapt:@repo/smoothui-utils
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
var cn = (...args) => twMerge(clsx(args));

// SmoothUI/scroll-image-reveal/index.tsx
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
var DEFAULT_PARALLAX_PX = 60;
var CIRCLE_MAX_RADIUS_PERCENT = 90;
var BLIND_BAND_SIZE_PX = 40;
var SCALE_START = 1.12;
var FULL_SCALE = 1;
var FULL_OPACITY = 1;
var REVEAL_SPEED_MULTIPLIER = 2.5;
var SPRING_CONFIG = { damping: 32, mass: 0.4, stiffness: 260 };
var DEFAULT_OFFSET = ["start 0.9", "end 0.6"];
var DEFAULT_ROUNDED = "rounded-2xl";
var NO_CLIP = "inset(0% 0% 0% 0%)";
var clampUnit = (value) => Math.min(1, Math.max(0, value));
var buildClipPath = (mask, direction, progress) => {
  const hiddenPercent = clampUnit(1 - progress) * 100;
  if (mask === "wipe") {
    return direction === "right"
      ? `inset(0% 0% 0% ${hiddenPercent}%)`
      : `inset(0% ${hiddenPercent}% 0% 0%)`;
  }
  if (mask === "curtain") {
    return direction === "down"
      ? `inset(${hiddenPercent}% 0% 0% 0%)`
      : `inset(0% 0% ${hiddenPercent}% 0%)`;
  }
  if (mask === "circle") {
    const radius = clampUnit(progress) * CIRCLE_MAX_RADIUS_PERCENT;
    return `circle(${radius}% at 50% 50%)`;
  }
  return NO_CLIP;
};
var buildBlindsMask = (direction, progress) => {
  const revealPx = clampUnit(progress) * BLIND_BAND_SIZE_PX;
  const axis =
    direction === "left" || direction === "right" ? "to right" : "to bottom";
  return `repeating-linear-gradient(${axis}, #000 0px, #000 ${revealPx}px, transparent ${revealPx}px, transparent ${BLIND_BAND_SIZE_PX}px)`;
};
function ScrollImageReveal({
  src,
  alt,
  mask = "wipe",
  direction = "left",
  parallax = DEFAULT_PARALLAX_PX,
  offset = DEFAULT_OFFSET,
  container,
  once = false,
  rounded = DEFAULT_ROUNDED,
  className,
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const maxRevealRef = useRef(0);
  const { scrollYProgress } = useScroll({ container, offset, target: ref });
  const baseSpring = useSpring(scrollYProgress, SPRING_CONFIG);
  const revealProgress = useTransform(baseSpring, (latest) => {
    const scaled = clampUnit(latest * REVEAL_SPEED_MULTIPLIER);
    if (!once) {
      return scaled;
    }
    maxRevealRef.current = Math.max(maxRevealRef.current, scaled);
    return maxRevealRef.current;
  });
  const clipPath = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask === "blinds" || mask === "scale"
      ? NO_CLIP
      : buildClipPath(mask, direction, latest),
  );
  const maskImage = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask !== "blinds"
      ? "none"
      : buildBlindsMask(direction, latest),
  );
  const scale = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask !== "scale"
      ? FULL_SCALE
      : SCALE_START + (FULL_SCALE - SCALE_START) * clampUnit(latest),
  );
  const revealOpacity = useTransform(revealProgress, (latest) =>
    shouldReduceMotion || mask !== "scale" ? FULL_OPACITY : clampUnit(latest),
  );
  const overscan = shouldReduceMotion ? 0 : Math.abs(parallax);
  const parallaxY = useTransform(baseSpring, (latest) =>
    shouldReduceMotion ? 0 : overscan - latest * overscan * 2,
  );
  return (
    <motion.div
      className={cn("relative overflow-hidden", rounded, className)}
      ref={ref}
      style={{
        clipPath,
        maskImage,
        WebkitMaskImage: maskImage,
      }}
    >
      <motion.img
        alt={alt}
        className="absolute inset-x-0 w-full object-cover"
        decoding="async"
        src={src}
        style={{
          // Overscan on both edges so the counter-parallax never drags the
          // image off its own frame and leaves a strip of background behind.
          height: `calc(100% + ${overscan * 2}px)`,
          opacity: revealOpacity,
          scale,
          top: -overscan,
          y: parallaxY,
        }}
      />
    </motion.div>
  );
}

// Interactive preview
import { useRef as useRef2 } from "react";
function artwork(i) {
  const palette = [
    ["#fac38b", "#b65170", "#502952"],
    ["#9af2df", "#548fbd", "#292a65"],
    ["#f5dd90", "#6bac91", "#244f64"],
    ["#efb6ee", "#966cb2", "#352752"],
  ][i % 4];
  const [sky, hills, water] = palette;
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 330"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${hills}"/></linearGradient></defs><path fill="url(#s)" d="M0 0h640v330H0z"/><circle cx="${170 + (i % 4) * 75}" cy="95" r="43" fill="#fff4ce"/><path fill="${hills}" d="M0 220Q85 190 142 130T310 168T505 150T640 143V330H0Z"/><path fill="${water}" d="M0 240Q110 160 230 206T460 221T640 195V330H0Z"/></svg>`,
    )
  );
}
function Demo() {
  const container = useRef2(null);
  return (
    <section
      ref={container}
      tabIndex={0}
      aria-label="滚动渐显画幅"
      style={{
        position: "relative",
        overflowY: "auto",
        height: "80vh",
        width: "min(80vw,450px)",
      }}
    >
      <p style={{ height: "22vh" }}>向下滚动 ↓</p>
      <ScrollImageReveal
        className="h-[52vh]"
        offset={["start 0.4", "start 0"]}
        container={container}
        src={artwork(1)}
        alt="山间暮色"
      />
      <div style={{ height: "46vh" }} />
    </section>
  );
}
export { Demo as default };
