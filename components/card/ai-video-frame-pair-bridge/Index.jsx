import React, { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowLeftRight, Crop, Film } from "lucide-react";
import { cn } from "../../_shared/cn.js";

function Landscape({ progress, ratio }) {
  const x = ratio === "16:9" ? 32 + progress * 96 : 68 + progress * 24;
  const y = 45 - 23 * progress;
  return (
    <svg
      viewBox="0 0 160 90"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full rounded-lg", ratio === "16:9" ? "aspect-video" : "aspect-[9/16]")}
      role="img"
      aria-label={"日出进度 " + Math.round(progress * 100) + "%"}
    >
      <rect width="160" height="90" fill="#e8f0fe" />
      <rect width="160" height="90" fill="#669df6" opacity={0.8 * (1 - progress)} />
      <circle cx={x} cy={y} r={14 + progress * 2} fill="white" />
      <path d="M0 61L29 39L63 57L97 33L160 61V90H0Z" fill="#1a73e8" />
      <path d="M0 64L28 52L85 65L146 44L160 52V90H0Z" fill="#041e49" />
      <rect y="66" width="160" height="24" fill="#a8c7fa" />
      <path
        d="M-17 69H17M-10 74H10M-6 79H6M-2 84H2"
        transform={"translate(" + x + " 0)"}
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AIVideoFramePairBridge({
  frames,
  onFramesChange,
  time,
  onTimeChange,
  renderFrame = (frame) => <Landscape {...frame} />,
}) {
  const id = useId();
  const endControl = useRef(null);
  const reduce = useReducedMotion();
  const [start, end] = frames;
  const compatible = start.ratio === end.ratio;
  const progress = start.progress + ((end.progress - start.progress) * time) / 4;

  function crop(index) {
    onFramesChange(
      frames.map((frame, i) =>
        index !== i ? frame : { ...frame, ratio: frame.ratio === "16:9" ? "9:16" : "16:9" },
      ),
    );
  }

  return (
    <section
      aria-label="首尾帧过渡"
      className="w-full max-w-[394px] sm:max-w-[456px] rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:p-6"
    >
      <div className="relative mb-3 flex items-start justify-between sm:mb-4">
        {frames.map((frame, i) => (
          <figure key={i} className="flex w-[35%] flex-col items-center gap-1">
            <motion.div
              key={frame.id}
              layoutId={reduce ? undefined : id + frame.id}
              transition={{ type: "spring", stiffness: 340, damping: 27 }}
              className="relative aspect-video w-full rounded-lg bg-[#f8f9fa]"
            >
              <div className="absolute inset-0 flex justify-center">{renderFrame(frame)}</div>
            </motion.div>
            <figcaption className="flex items-center gap-1 text-xs">
              {i ? "尾帧" : "首帧"}
              <button
                type="button"
                ref={i === 1 ? endControl : undefined}
                onClick={() => crop(i)}
                aria-label={(i ? "切换尾帧比例，当前 " : "切换首帧比例，当前 ") + frame.ratio}
                className="flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-1.5 text-[#0b57d0] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8]"
              >
                <Crop size={12} aria-hidden />
                {frame.ratio}
              </button>
            </figcaption>
          </figure>
        ))}
        <div className="absolute inset-x-[35%] top-0 bottom-8 grid place-items-center">
          <svg viewBox="0 0 100 6" className="absolute w-full" aria-hidden>
            <path d="M0 3H100" stroke="#d3e3fd" strokeWidth="2" />
            {compatible && (
              <motion.path
                d="M0 3H100"
                stroke="#1a73e8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="12 24"
                initial={{ strokeDashoffset: 0 }}
                animate={{ strokeDashoffset: reduce ? 0 : -36 }}
                transition={reduce ? { duration: 0 } : { repeat: Infinity, duration: 1.2, ease: "linear" }}
              />
            )}
          </svg>
          <button
            type="button"
            aria-label="交换首尾帧"
            onClick={() => onFramesChange([end, start])}
            className="relative grid size-9 cursor-pointer place-items-center rounded-full bg-[#e8f0fe] text-[#0b57d0] hover:bg-[#d3e3fd] focus-visible:outline-[#1a73e8]"
          >
            <ArrowLeftRight size={18} aria-hidden />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-[#dadce0] pt-3 sm:pt-4">
        <div className="relative aspect-video w-[35%] rounded-lg bg-[#f8f9fa]" aria-label="过渡预览">
          <div className="absolute inset-0 flex items-center justify-center">
            {compatible ? (
              renderFrame({ progress, ratio: start.ratio })
            ) : (
              <AlertCircle size={20} className="text-[#0b57d0]" aria-hidden />
            )}
          </div>
        </div>
        {compatible ? (
          <label className="grid min-w-0 flex-1 text-xs tabular-nums">
            <span className="flex items-center gap-1.5">
              <Film size={14} aria-hidden />
              过渡预览
              <span className="ml-auto text-[#0b57d0]">{time.toFixed(2)}s</span>
            </span>
            <input
              type="range"
              aria-label="关键帧时间"
              aria-valuetext={time.toFixed(2) + " 秒"}
              min={0}
              max={4}
              step={0.05}
              value={time}
              onChange={(event) => onTimeChange(event.target.valueAsNumber)}
              className="h-6 w-full min-w-0 cursor-ew-resize accent-[#1a73e8]"
            />
            <span className="flex justify-between text-[#5f6368]">
              <span>0s</span>
              <span>4s</span>
            </span>
          </label>
        ) : (
          <div role="alert" className="text-[13px]">
            首尾帧比例不一致
            <button
              type="button"
              onClick={() => {
                crop(1);
                endControl.current?.focus();
              }}
              className="mt-1 block cursor-pointer rounded-full bg-[#e8f0fe] px-3 py-1.5 text-[#041e49] hover:bg-[#d3e3fd] focus-visible:outline-[#1a73e8]"
            >
              尾帧改为 {start.ratio}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Demo() {
  const [frames, setFrames] = useState([
    { id: "dawn", progress: 0, ratio: "16:9" },
    { id: "sunrise", progress: 1, ratio: "16:9" },
  ]);
  const [time, setTime] = useState(2);
  return (
    <AIVideoFramePairBridge frames={frames} onFramesChange={setFrames} time={time} onTimeChange={setTime} />
  );
}
