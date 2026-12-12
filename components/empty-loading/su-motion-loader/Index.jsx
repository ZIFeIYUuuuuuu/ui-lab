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
import React, { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "../../_shared/cn.js";
import { motion, useReducedMotion } from "motion/react";
export const MOTION_LOADER_VARIANTS = [
  "orbit",
  "newton-cradle",
  "pendulum",
  "hourglass",
  "morph-ring",
  "square-snake",
  "comet",
  "radar",
  "cube-flip",
  "wave-bars",
  "breathing-glow",
  "dot-ring",
];
const DEFAULT_SIZE = 40;
const DEFAULT_SPEED = 1;
const DEFAULT_LABEL = "Loading";
const DEFAULT_VARIANT = "orbit";
const LINEAR = [0, 0, 1, 1];
const EASE_IN_OUT = [0.645, 0.045, 0.355, 1];
const EASE_OUT = [0.23, 1, 0.32, 1];
const CYCLE = 1.1;
const SLOW_CYCLE = 1.4;
const FULL_TURN = 360;
const HALF_TURN = 180;
const DOT_RATIO = 0.2;
const SMALL_DOT_RATIO = 0.14;
const TRACK_OPACITY = 0.2;
const TRAIL_LENGTH = 4;
const TRAIL_STEP_DEG = 16;
const CRADLE_BALLS = 5;
const CRADLE_SWING_DEG = 34;
const PENDULUM_SWING_DEG = 32;
const WAVE_BARS = 5;
const WAVE_MIN_SCALE = 0.3;
const WAVE_STAGGER = 0.1;
const RING_DOTS = 8;
const RING_DOT_FADE = 0.15;
const RING_STAGGER = 0.09;
const SNAKE_CELL_RATIO = 0.38;
const SNAKE_CORNERS = 4;
const GLOW_SCALE = 1.25;
const GLOW_MIN_OPACITY = 0.45;
const HALF = 0.5;
const loop = (duration, ease) => ({
  duration,
  ease,
  repeat: Number.POSITIVE_INFINITY,
  repeatType: "loop",
});
const delayedLoop = (duration, ease, delay) => ({ ...loop(duration, ease), delay });
const dotStyle = (diameter) => ({
  height: `${diameter}px`,
  width: `${diameter}px`,
});
const idList = (prefix, count) =>
  Array.from({ length: count }, (_, index) => `${prefix}-${index}`);
const CRADLE_IDS = idList("cradle", CRADLE_BALLS);
const SNAKE_IDS = idList("snake", SNAKE_CORNERS);
const COMET_IDS = idList("comet", TRAIL_LENGTH);
const WAVE_IDS = idList("wave", WAVE_BARS);
const RING_IDS = idList("ring", RING_DOTS);
const OrbitLoader = ({ reduce, size, speed }) => {
  const dot = size * DOT_RATIO;
  return (
    <>
      <span
        className="absolute inset-0 rounded-full border border-current"
        style={{ opacity: TRACK_OPACITY }}
      />
      <motion.span
        animate={reduce ? void 0 : { rotate: FULL_TURN }}
        className="absolute inset-0"
        transition={reduce ? void 0 : loop(CYCLE / speed, LINEAR)}
      >
        <span
          className="absolute top-0 left-1/2 rounded-full bg-current"
          style={{
            ...dotStyle(dot),
            marginLeft: -dot * HALF,
            marginTop: -dot * HALF,
          }}
        />
      </motion.span>
    </>
  );
};
const CRADLE_TIMES = [0, 0.25, 0.5, 0.75, 1];
const cradleKeyframes = (index) => {
  if (index === 0) {
    return [0, -CRADLE_SWING_DEG, 0, 0, 0];
  }
  if (index === CRADLE_BALLS - 1) {
    return [0, 0, 0, CRADLE_SWING_DEG, 0];
  }
};
const NewtonCradleLoader = ({ reduce, size, speed }) => {
  const ball = size / CRADLE_BALLS;
  return (
    <span className="absolute inset-0 flex items-start justify-center">
      {CRADLE_IDS.map((id, index) => {
        const keyframes = cradleKeyframes(index);
        return (
          <motion.span
            animate={reduce || !keyframes ? void 0 : { rotate: keyframes }}
            className="relative block"
            key={id}
            style={{
              height: `${size}px`,
              transformOrigin: "top center",
              width: `${ball}px`,
            }}
            transition={
              reduce || !keyframes
                ? void 0
                : {
                    ...loop(SLOW_CYCLE / speed, EASE_IN_OUT),
                    times: CRADLE_TIMES,
                  }
            }
          >
            <span
              className="absolute top-0 bottom-0 left-1/2 w-px bg-current"
              style={{ opacity: TRACK_OPACITY }}
            />
            <span
              className="absolute bottom-0 left-1/2 rounded-full bg-current"
              style={{ ...dotStyle(ball), marginLeft: -ball * HALF }}
            />
          </motion.span>
        );
      })}
    </span>
  );
};
const PendulumLoader = ({ reduce, size, speed }) => {
  const bob = size * DOT_RATIO * 1.5;
  return (
    <motion.span
      animate={
        reduce
          ? void 0
          : {
              rotate: [-PENDULUM_SWING_DEG, PENDULUM_SWING_DEG, -PENDULUM_SWING_DEG],
            }
      }
      className="absolute inset-0"
      style={{ transformOrigin: "top center" }}
      transition={reduce ? void 0 : loop(SLOW_CYCLE / speed, EASE_IN_OUT)}
    >
      <span
        className="absolute top-0 bottom-2 left-1/2 w-px bg-current"
        style={{ opacity: TRACK_OPACITY }}
      />
      <span
        className="absolute bottom-0 left-1/2 rounded-full bg-current"
        style={{ ...dotStyle(bob), marginLeft: -bob * HALF }}
      />
    </motion.span>
  );
};
const HourglassLoader = ({ reduce, size, speed }) => (
  <motion.svg
    animate={reduce ? void 0 : { rotate: [0, 0, HALF_TURN, HALF_TURN, FULL_TURN] }}
    className="absolute inset-0 fill-current"
    height={size}
    transition={
      reduce
        ? void 0
        : {
            ...loop(SLOW_CYCLE / speed, EASE_IN_OUT),
            times: [0, 0.3, 0.5, 0.8, 1],
          }
    }
    viewBox="0 0 24 24"
    width={size}
  >
    <path d="M5 2h14v2l-6 8 6 8v2H5v-2l6-8-6-8V2z" opacity={TRACK_OPACITY} />
    <path d="M7 4h10l-5 6.5L7 4zm0 16h10l-5-6.5L7 20z" />
  </motion.svg>
);
const MorphRingLoader = ({ reduce, size, speed }) => (
  <motion.svg
    animate={reduce ? void 0 : { scale: [1, 0.88, 1] }}
    className="absolute inset-0 stroke-current"
    fill="none"
    height={size}
    transition={reduce ? void 0 : loop(CYCLE / speed, EASE_IN_OUT)}
    viewBox="0 0 48 48"
    width={size}
  >
    <motion.circle
      animate={reduce ? void 0 : { rotate: FULL_TURN }}
      cx="24"
      cy="24"
      r="20"
      strokeDasharray="62 64"
      strokeLinecap="round"
      strokeWidth="4"
      style={{ transformOrigin: "center" }}
      transition={reduce ? void 0 : loop(CYCLE / speed, LINEAR)}
    />
    <motion.circle
      animate={reduce ? void 0 : { rotate: -FULL_TURN }}
      cx="24"
      cy="24"
      opacity={0.45}
      r="11"
      strokeDasharray="24 45"
      strokeLinecap="round"
      strokeWidth="4"
      style={{ transformOrigin: "center" }}
      transition={reduce ? void 0 : loop((CYCLE * 1.5) / speed, LINEAR)}
    />
  </motion.svg>
);
const SquareSnakeLoader = ({ reduce, size, speed }) => {
  const cell = size * SNAKE_CELL_RATIO;
  const travel = size - cell;
  const positions = [
    { left: 0, top: 0 },
    { left: travel, top: 0 },
    { left: travel, top: travel },
    { left: 0, top: travel },
  ];
  return (
    <>
      {SNAKE_IDS.map((id, index) => (
        <span
          className="absolute rounded-sm bg-current"
          key={id}
          style={{
            ...positions[index],
            ...dotStyle(cell),
            opacity: TRACK_OPACITY,
          }}
        />
      ))}
      <motion.span
        animate={reduce ? void 0 : { x: [0, travel, travel, 0, 0], y: [0, 0, travel, travel, 0] }}
        className="absolute top-0 left-0 rounded-sm bg-current"
        style={dotStyle(cell)}
        transition={
          reduce
            ? void 0
            : {
                ...loop(SLOW_CYCLE / speed, EASE_IN_OUT),
                times: [0, 0.25, 0.5, 0.75, 1],
              }
        }
      />
    </>
  );
};
const CometLoader = ({ reduce, size, speed }) => {
  const dot = size * SMALL_DOT_RATIO;
  return (
    <motion.span
      animate={reduce ? void 0 : { rotate: FULL_TURN }}
      className="absolute inset-0"
      transition={reduce ? void 0 : loop(CYCLE / speed, LINEAR)}
    >
      {COMET_IDS.map((id, index) => (
        <span
          className="absolute inset-0"
          key={id}
          style={{ transform: `rotate(${-index * TRAIL_STEP_DEG}deg)` }}
        >
          <span
            className="absolute top-0 left-1/2 rounded-full bg-current"
            style={{
              ...dotStyle(dot * (1 - index / (TRAIL_LENGTH * 2))),
              marginLeft: -dot * HALF,
              opacity: 1 - index / TRAIL_LENGTH,
            }}
          />
        </span>
      ))}
    </motion.span>
  );
};
const RadarLoader = ({ reduce, size, speed }) => {
  const dot = size * SMALL_DOT_RATIO;
  return (
    <>
      <span
        className="absolute inset-0 rounded-full border border-current"
        style={{ opacity: TRACK_OPACITY }}
      />
      <span className="absolute inset-0 overflow-hidden rounded-full">
        <motion.span
          animate={reduce ? void 0 : { rotate: FULL_TURN }}
          className="absolute inset-0"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, transparent 260deg, currentColor 360deg)",
          }}
          transition={reduce ? void 0 : loop(CYCLE / speed, LINEAR)}
        />
      </span>
      <span
        className="absolute top-1/2 left-1/2 rounded-full bg-current"
        style={{
          ...dotStyle(dot),
          marginLeft: -dot * HALF,
          marginTop: -dot * HALF,
        }}
      />
    </>
  );
};
const CubeFlipLoader = ({ reduce, size, speed }) => (
  <span className="absolute inset-0" style={{ perspective: `${size * 3}px` }}>
    <motion.span
      animate={
        reduce
          ? void 0
          : {
              rotateX: [0, HALF_TURN, HALF_TURN, FULL_TURN],
              rotateY: [0, 0, HALF_TURN, HALF_TURN],
            }
      }
      className="absolute inset-0 rounded-md bg-current"
      transition={
        reduce
          ? void 0
          : {
              ...loop((SLOW_CYCLE * 1.5) / speed, EASE_IN_OUT),
              times: [0, 0.33, 0.66, 1],
            }
      }
    />
  </span>
);
const WaveBarsLoader = ({ reduce, size, speed }) => {
  const barWidth = size / (WAVE_BARS * 2);
  return (
    <span
      className="absolute inset-0 flex items-center justify-between"
      style={{ gap: `${barWidth * HALF}px` }}
    >
      {WAVE_IDS.map((id, index) => (
        <motion.span
          animate={reduce ? void 0 : { scaleY: [WAVE_MIN_SCALE, 1, WAVE_MIN_SCALE] }}
          className="flex-1 rounded-full bg-current"
          key={id}
          style={{
            height: `${size}px`,
            scaleY: reduce ? WAVE_MIN_SCALE + index * WAVE_STAGGER : void 0,
          }}
          transition={
            reduce ? void 0 : delayedLoop(CYCLE / speed, EASE_IN_OUT, index * WAVE_STAGGER)
          }
        />
      ))}
    </span>
  );
};
const BreathingGlowLoader = ({ reduce, size, speed }) => {
  const core = size * HALF;
  return (
    <>
      <motion.span
        animate={
          reduce
            ? void 0
            : {
                opacity: [GLOW_MIN_OPACITY, 0, GLOW_MIN_OPACITY],
                scale: [1, GLOW_SCALE, 1],
              }
        }
        className="absolute inset-0 rounded-full bg-current blur-md"
        style={{ opacity: GLOW_MIN_OPACITY }}
        transition={reduce ? void 0 : loop(SLOW_CYCLE / speed, EASE_IN_OUT)}
      />
      <motion.span
        animate={reduce ? void 0 : { scale: [1, GLOW_SCALE, 1] }}
        className="rounded-full bg-current"
        style={dotStyle(core)}
        transition={reduce ? void 0 : loop(SLOW_CYCLE / speed, EASE_OUT)}
      />
    </>
  );
};
const DotRingLoader = ({ reduce, size, speed }) => {
  const dot = size * SMALL_DOT_RATIO;
  const radius = size * HALF - dot * HALF;
  return (
    <>
      {RING_IDS.map((id, index) => (
        <motion.span
          animate={reduce ? void 0 : { opacity: [1, RING_DOT_FADE] }}
          className="absolute top-1/2 left-1/2 rounded-full bg-current"
          key={id}
          style={{
            ...dotStyle(dot),
            marginLeft: -dot * HALF,
            marginTop: -dot * HALF,
            opacity: reduce ? 1 - index * RING_DOT_FADE * HALF : void 0,
            transform: `rotate(${(index * FULL_TURN) / RING_DOTS}deg) translateY(${-radius}px)`,
          }}
          transition={reduce ? void 0 : delayedLoop(CYCLE / speed, LINEAR, index * RING_STAGGER)}
        />
      ))}
    </>
  );
};
const VARIANT_RENDERERS = {
  "breathing-glow": BreathingGlowLoader,
  comet: CometLoader,
  "cube-flip": CubeFlipLoader,
  "dot-ring": DotRingLoader,
  hourglass: HourglassLoader,
  "morph-ring": MorphRingLoader,
  "newton-cradle": NewtonCradleLoader,
  orbit: OrbitLoader,
  pendulum: PendulumLoader,
  radar: RadarLoader,
  "square-snake": SquareSnakeLoader,
  "wave-bars": WaveBarsLoader,
};
const MotionLoader = ({
  className,
  color,
  label = DEFAULT_LABEL,
  size = DEFAULT_SIZE,
  speed = DEFAULT_SPEED,
  variant = DEFAULT_VARIANT,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const Renderer = VARIANT_RENDERERS[variant] ?? VARIANT_RENDERERS.orbit;
  const safeSpeed = speed > 0 ? speed : DEFAULT_SPEED;
  return (
    <span
      aria-label={label}
      aria-live="polite"
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      role="status"
      style={{
        color: color ?? "currentColor",
        height: `${size}px`,
        width: `${size}px`,
      }}
    >
      <Renderer reduce={Boolean(shouldReduceMotion)} size={size} speed={safeSpeed} />
      <span className="sr-only">{label}</span>
    </span>
  );
};
export { MotionLoader };

const labels = [
  "轨道",
  "牛顿摆",
  "单摆",
  "沙漏",
  "双环",
  "方格",
  "彗星",
  "雷达",
  "翻转",
  "声波",
  "呼吸",
  "点阵",
];
export default function Index() {
  const [variant, setVariant] = useState("wave-bars");
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();
  return (
    <section
      className="w-full rounded-3xl border bg-white p-5 shadow-sm"
      style={{ maxWidth: "340px", borderColor: "#e3e6eb" }}
    >
      <div className="grid place-items-center" style={{ height: "clamp(104px,30vh,148px)" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={ready ? "ready" : variant}
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.86 }}
            transition={{ duration: reduce ? 0 : 0.15 }}
            className="flex flex-col items-center gap-3"
          >
            {ready ? (
              <span
                className="grid size-11 place-items-center rounded-full"
                style={{ background: "#e0f4e8", color: "#137333" }}
                data-state="ready"
              >
                <Check size={26} />
              </span>
            ) : (
              <MotionLoader variant={variant} size={44} label="加载中" color="#1a73e8" />
            )}
            <span className="text-sm font-medium" aria-live="polite">
              {ready ? "已就绪" : "加载中"}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <div className="relative">
          <select
            aria-label="节奏模式"
            value={variant}
            onChange={(e) => {
              setVariant(e.target.value);
              setReady(false);
            }}
            className="h-10 w-32 cursor-pointer rounded-full border bg-white pl-5 text-sm"
            style={{ appearance: "none", borderColor: "#dadce0" }}
          >
            {MOTION_LOADER_VARIANTS.map((v, i) => (
              <option key={v} value={v}>
                {labels[i]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-3" size={16} />
        </div>
        <button
          type="button"
          onClick={() => setReady(!ready)}
          className="h-10 w-32 cursor-pointer rounded-full bg-[#1a73e8] text-sm font-medium text-white hover:bg-[#1765cc]"
        >
          {ready ? "重新加载" : "标记就绪"}
        </button>
      </div>
    </section>
  );
}
