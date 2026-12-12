import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ImagePlus, SlidersHorizontal, Undo2, X } from "lucide-react";
import { cn } from "../../_shared/cn.js";

const references = [
  {
    name: "山间月",
    art: (
      <>
        <rect width="100" height="100" fill="#e8f0fe" />
        <circle cx="61" cy="39" r="17" fill="#1a73e8" />
        <path d="M0 64L34 33L100 86V100H0Z" fill="#a8c7fa" />
        <path d="M0 82L80 44L100 54V100H0Z" fill="#041e49" />
      </>
    ),
  },
  {
    name: "拱廊",
    art: (
      <>
        <rect width="100" height="100" fill="#a8c7fa" />
        <path d="M10 100V50a40 40 0 0 1 80 0V100Z" fill="#1a73e8" />
        <path d="M25 100V50a25 25 0 0 1 50 0V100Z" fill="#fff" />
        <path d="M41 100V50a9 9 0 0 1 18 0V100Z" fill="#041e49" />
      </>
    ),
  },
  {
    name: "涟漪",
    art: (
      <>
        <rect width="100" height="100" fill="#041e49" />
        {[54, 39, 24, 9].map((r, i) => (
          <circle
            key={r}
            cx="42"
            cy="56"
            r={r}
            stroke={i % 2 ? "#d3e3fd" : "#1a73e8"}
            strokeWidth="9"
            fill="none"
          />
        ))}
      </>
    ),
  },
];

const formats = ["1:1", "16:9", "9:16"];

function dimensions(ratio, size) {
  const [w, h] = ratio.split(":").map(Number);
  return { width: (size * w) / Math.max(w, h), height: (size * h) / Math.max(w, h) };
}

export function AIRefImageWeightPill({ value, onChange, images = references }) {
  const { prompt, image, weight, ratio } = value;
  const [removed, setRemoved] = useState(null);
  const tiles = useRef([]);
  const reduce = useReducedMotion();
  const selected = image != null;

  function choose(index) {
    onChange({ ...value, image: index });
    setRemoved(null);
  }

  function toggleImage() {
    if (selected) {
      setRemoved(image);
      onChange({ ...value, image: null });
    } else {
      choose(removed);
      tiles.current[removed]?.focus();
    }
  }

  return (
    <section
      aria-label="生图参数"
      className="grid w-full max-w-[450px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-4 text-sm text-[#202124] sm:gap-4 sm:p-6"
    >
      <label className="flex items-center gap-2 rounded-xl bg-[#f8f9fa] px-3 py-2.5 focus-within:outline-2 focus-within:outline-[#1a73e8]">
        <ImagePlus aria-hidden size={18} className="shrink-0 text-[#1a73e8]" />
        <input
          type="text"
          aria-label="提示词"
          placeholder="描述想要的画面"
          className="min-w-0 flex-1 outline-none"
          value={prompt}
          onChange={(event) => onChange({ ...value, prompt: event.target.value })}
        />
      </label>
      <div role="group" aria-label="选择参考图" className="flex items-center gap-2">
        {images.map(({ name, art }, i) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={i === image}
            title={name}
            ref={(node) => {
              tiles.current[i] = node;
            }}
            onClick={() => choose(i)}
            className={cn(
              "relative grid size-14 cursor-pointer place-items-center rounded-xl border bg-[#f8f9fa] outline-offset-2 hover:border-[#1a73e8] focus-visible:outline-[#1a73e8]",
              image === i ? "border-[#1a73e8] ring-1 ring-[#1a73e8]" : "border-[#dadce0]",
            )}
          >
            <motion.svg
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden
              initial={false}
              animate={dimensions(ratio, 48)}
              transition={{ duration: reduce ? 0 : 0.18 }}
              className="rounded-lg"
            >
              {art}
            </motion.svg>
            {image === i && (
              <span className="absolute -right-1 -bottom-1 rounded-full border-2 border-white bg-[#1a73e8] p-0.5 text-white">
                <Check size={11} strokeWidth={3} aria-hidden />
              </span>
            )}
          </button>
        ))}
        {(selected || removed != null) && (
          <button
            type="button"
            onClick={toggleImage}
            aria-label={selected ? "移除参考图" : "撤销移除"}
            className="ml-auto flex cursor-pointer items-center gap-1 rounded-full px-2 py-2 text-[13px] text-[#0b57d0] hover:bg-[#e8f0fe] focus-visible:outline-[#1a73e8]"
          >
            {selected ? (
              <>
                <X size={15} aria-hidden />
                移除
              </>
            ) : (
              <>
                <Undo2 size={15} aria-hidden />
                撤销
              </>
            )}
          </button>
        )}
      </div>
      <label className={cn("flex items-center gap-2 text-[13px]", !selected && "text-[#5f6368]")}>
        <SlidersHorizontal size={15} aria-hidden />
        风格权重
        <input
          type="range"
          aria-label="风格权重"
          aria-valuetext={weight + "%"}
          min="0"
          max="100"
          disabled={!selected}
          value={weight}
          onChange={(event) => onChange({ ...value, weight: event.target.valueAsNumber })}
          className="h-6 min-w-0 flex-1 cursor-pointer accent-[#1a73e8] disabled:cursor-default"
        />
        <span className="w-10 text-right tabular-nums">{selected ? weight + "%" : "—"}</span>
      </label>
      <div role="group" aria-label="画幅" className="flex items-center justify-between gap-1 text-[13px]">
        画幅
        {formats.map((format) => (
          <button
            key={format}
            aria-pressed={ratio === format}
            type="button"
            onClick={() => onChange({ ...value, ratio: format })}
            className={cn(
              "flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 tabular-nums focus-visible:outline-[#1a73e8] sm:px-5",
              ratio === format
                ? "border-transparent bg-[#d3e3fd] text-[#041e49]"
                : "border-[#dadce0] hover:bg-[#f8f9fa]",
            )}
          >
            <span aria-hidden className="rounded-[2px] border" style={dimensions(format, 14)} />
            {format}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Demo() {
  const [value, setValue] = useState({ prompt: "蓝调山谷，极简旅行海报", image: 0, weight: 65, ratio: "1:1" });
  return <AIRefImageWeightPill value={value} onChange={setValue} />;
}
