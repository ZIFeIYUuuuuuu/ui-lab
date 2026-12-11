import React, { useState } from "react";
import { motion } from "motion/react";

function Art({ tone = 0 }) {
  const id = React.useId();
  const [sky, haze, ridge, water] = [
    ["#94bbec", "#f3eee4", "#738fb1", "#344f70"],
    ["#eb9b93", "#fff1c8", "#bb7f90", "#624964"],
    ["#152849", "#747ca8", "#474f83", "#212d50"],
  ][tone];
  return (
    <svg
      aria-hidden="true"
      className="w-full h-full"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id} x2=".2" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={haze} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={"url(#" + id + ")"} />
      <circle cx={248 - tone * 24} cy="68" r="26" fill="#fff8e3" />
      {tone === 2 &&
        Array.from({ length: 32 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 83) % 400}
            cy={(i * 31) % 92}
            r={i % 3 === 0 ? 1.4 : 0.7}
            fill="white"
          />
        ))}
      <path
        d="M0 141 80 98 105 107 168 60 235 126 291 91 400 145V240H0Z"
        fill={ridge}
      />
      <path d="m123 96 45-36 30 29-23-12-10 6-4-7Z" fill="#fff" opacity=".76" />
      <path
        d="M0 124Q50 112 122 151T271 145Q340 110 400 122V240H0Z"
        fill={water}
      />
      <path
        d="M0 158Q109 147 180 160T400 150V240H0Z"
        fill={"url(#" + id + ")"}
      />
      <path
        d="M0 174Q91 160 158 175T280 176Q185 185 138 181T0 193ZM400 184Q307 179 214 201T0 215V240H400Z"
        fill={water}
        opacity=".72"
      />
    </svg>
  );
}

const primary =
  "cursor-pointer rounded-full bg-[#1a73e8] px-3 py-1.5 text-xs text-white";
const pill =
  "cursor-pointer rounded-full bg-white/90 px-3 py-1.5 text-xs text-slate-700";
const frame =
  "relative h-[min(58vh,270px)] w-[min(82vw,490px)] overflow-hidden rounded-2xl";

export default function AIResultPromptOverlay() {
  const [tone, setTone] = useState(0);
  const [copied, setCopied] = useState(false);
  const prompt = [
    "晨雾中的雪峰与湖湾，冰蓝渐变",
    "落日映照山湖，玫瑰金色调",
    "极夜星河下的群山，靛蓝色调",
  ][tone];
  return (
    <section
      tabIndex={0}
      style={{ width: "min(82vw, 490px)", height: "min(58vh, 270px)" }}
      className={frame + " group"}
    >
      <motion.div
        key={tone}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        className="h-full"
      >
        <Art tone={tone} />
      </motion.div>
      <div className="absolute inset-x-2 bottom-2 translate-y-[125%] rounded-xl bg-white/75 p-3 backdrop-blur-lg transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
        <p className="mb-2 text-sm">{prompt}</p>
        <button
          className={pill}
          onClick={async () => {
            await navigator.clipboard.writeText(prompt);
            setCopied(true);
          }}
        >
          {copied ? "✓ 已复制" : "复制提示词"}
        </button>{" "}
        <button
          className={primary}
          onClick={() => {
            setTone((tone + 1) % 3);
            setCopied(false);
          }}
        >
          生成变体
        </button>
      </div>
    </section>
  );
}
