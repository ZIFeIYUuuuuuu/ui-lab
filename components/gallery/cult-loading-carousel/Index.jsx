/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
const carouselVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
  }),
};
const textVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.5 } },
};

import React, { useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const scenes = [
  ["午后回廊", "#62382c", "#e38559", "#ffe4be", "#68afca"],
  ["潮汐剧场", "#093547", "#189797", "#c7fafa", "#f4ba88"],
  ["日落天台", "#38274d", "#975684", "#ffc7b6", "#eb906e"],
];

function Architecture({ index }) {
  const id = useId();
  const [title, dark, mid, lit, sky] = scenes[index];
  return (
    <svg
      className="size-full"
      viewBox="0 0 760 350"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={id + "wall"} x2="1" y2=".25">
          <stop stopColor={dark} />
          <stop offset=".6" stopColor={mid} />
          <stop offset="1" stopColor={lit} />
        </linearGradient>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={lit} />
        </linearGradient>
        <linearGradient id={id + "ball"} x1=".26" y1=".9" x2=".9" y2=".25">
          <stop stopColor={dark} />
          <stop offset=".68" stopColor={mid} />
          <stop offset="1" stopColor={lit} />
        </linearGradient>
      </defs>
      <rect width={760} height={350} fill={"url(#" + id + "sky)"} />
      <circle cx={[435, 280, 474][index]} cy={118} r={47} fill="#fff5d9" />
      <path d="M0 208 Q220 160 374 199 T760 171 V350H0Z" fill={mid} opacity=".55" />
      <path d="M0 178 Q200 238 389 210 T760 198 V350H0Z" fill={dark} opacity=".64" />
      <rect y={228} width={760} height={122} fill={lit} />
      {index === 0 &&
        [0, 1, 2, 3].map((k) => (
          <g
            key={k}
            transform={`translate(${150 - k * 126} ${102 - k * 70}) scale(${0.53 + k * 0.31} ${0.61 + k * 0.32})`}
          >
            <path d="M-400 -270H1300V260H595V160a165 165 0 0 0 -330 0v100H-400Z" fill={dark} />
            <path
              d="M-400 -270H1300V260H557V160a165 165 0 0 0 -330 0v100H-400Z"
              fill={"url(#" + id + "wall)"}
            />
            <path
              d="M227 260L14 365H-400V260Z M557 260l-213 105h210L767 260Z"
              fill={dark}
              opacity=".62"
            />
          </g>
        ))}
      {index === 1 && (
        <>
          <circle
            cx={402}
            cy={192}
            r={206}
            fill="none"
            stroke={"url(#" + id + "wall)"}
            strokeWidth={62}
          />
          <path
            d="M0 84L95 37V235L224 350H0Z M760 56L665 22V235L504 350H760Z"
            fill={"url(#" + id + "wall)"}
          />
          <path d="M0 350L205 228H589L760 350Z" fill={sky} />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={`M${204 - 17 * i} ${230 + i * i}h${380 + 31 * i}`}
              stroke={lit}
              strokeWidth="2"
              opacity=".64"
            />
          ))}
        </>
      )}
      {index === 2 && (
        <>
          <path
            d="M0 0H234V230L0 325Z M760 25L592 91V228L760 319Z"
            fill={"url(#" + id + "wall)"}
          />
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} transform={"translate(" + (110 + i * 23) + " " + (310 - i * 19) + ")"}>
              <rect width="150" height={240} fill={dark} />
              <rect width="150" height="20" fill={lit} />
              <path d="M150 0l50 20v250H150Z" fill={mid} />
            </g>
          ))}
        </>
      )}
      <ellipse cx="442" cy="289" rx="84" ry="9" fill={dark} opacity=".48" />
      <circle cx="505" cy="252" r="38" fill={"url(#" + id + "ball)"} />
    </svg>
  );
}

const button = "grid size-9 cursor-pointer place-items-center rounded-full hover:bg-gray-200";
export default function Index({ autoplayInterval = 4500 }) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(!!reduce);
  const [{ current, direction }, select] = useState({ current: 0, direction: 1 });
  function move(delta) {
    if (delta)
      select({ current: (current + delta + scenes.length) % scenes.length, direction: delta });
  }
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full overflow-hidden rounded-2xl border bg-white shadow-sm"
      style={{ maxWidth: "min(625px,158vh)", borderColor: "#e1e4e8" }}
    >
      <style>{`@keyframes cult-slide-duration {from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
      <div className="relative overflow-hidden" style={{ height: "clamp(115px,57vh,284px)" }}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            className="absolute inset-0"
            key={current}
            variants={carouselVariants}
            custom={direction}
            initial={reduce ? false : "enter"}
            animate="center"
            exit={reduce ? undefined : "exit"}
            transition={{ duration: reduce ? 0 : 0.8, ease: "easeInOut" }}
          >
            <Architecture index={current} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="px-4 pb-3">
        <div className="flex gap-2">
          {scenes.map(([title], i) => (
            <button
              className="flex h-6 flex-1 cursor-pointer items-center"
              key={title}
              type="button"
              aria-label={"第" + (i + 1) + "张"}
              aria-current={i === current ? "true" : undefined}
              onClick={() => move(i - current)}
            >
              <span
                className="relative h-1 w-full overflow-hidden rounded-full"
                style={{
                  background: "#e1e6ed",
                  borderLeft: i === current ? "4px solid #1a73e8" : undefined,
                }}
              >
                {i <= current && (
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-[#1a73e8]"
                    key={current}
                    onAnimationEnd={() => i === current && move(1)}
                    style={
                      i === current
                        ? {
                            animation:
                              "cult-slide-duration " + autoplayInterval + "ms linear forwards",
                            animationPlayState: paused ? "paused" : "running",
                            minWidth: 4,
                          }
                        : undefined
                    }
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <motion.h3
            key={current}
            className="flex items-center gap-3 text-sm font-medium"
            variants={textVariants}
            initial={reduce ? false : "hidden"}
            animate="visible"
          >
            <span className="font-mono text-xs text-[#5f6368]">0{current + 1} / 03</span>
            {scenes[current][0]}
          </motion.h3>
          <div className="flex items-center gap-1">
            <button type="button" className={button} aria-label="上一张" onClick={() => move(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-[#1a73e8] text-white hover:bg-[#1765cc]"
              aria-label={paused ? "继续轮播" : "暂停轮播"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={14} fill="currentColor" />
              ) : (
                <Pause size={14} fill="currentColor" />
              )}
            </button>
            <button type="button" className={button} aria-label="下一张" onClick={() => move(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
