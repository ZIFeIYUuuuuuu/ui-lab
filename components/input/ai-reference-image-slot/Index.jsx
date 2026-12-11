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

export default function AIReferenceImageSlot() {
  const [selected, select] = useState(null);
  const [weight, setWeight] = useState(65);
  return (
    <section
      style={{ width: "min(84vw, 380px)" }}
      className="w-[min(84vw,380px)] rounded-3xl bg-white p-5 shadow-sm"
    >
      <p className="mb-3 text-sm">选择参考图</p>
      <div className="flex gap-2">
        {["湖畔", "落日", "极夜"].map((label, i) => (
          <button
            key={label}
            aria-label={label}
            onClick={() => select(i)}
            className="h-14 flex-1 overflow-hidden rounded-lg bg-blue-50"
          >
            {selected !== i && (
              <motion.div layoutId={"ref" + i} className="h-full">
                <Art tone={i} />
              </motion.div>
            )}
          </button>
        ))}
      </div>
      <div className="mt-4 flex h-14 items-center gap-3 rounded-full bg-slate-100 px-3 text-sm">
        {selected === null ? (
          "添加参考图"
        ) : (
          <>
            <motion.div
              layoutId={"ref" + selected}
              className="size-10 overflow-hidden rounded-full"
            >
              <Art tone={selected} />
            </motion.div>
            <label className="flex flex-1 items-center gap-2">
              权重
              <input
                className="min-w-0 w-20"
                type="range"
                value={weight}
                onChange={(e) => setWeight(+e.target.value)}
              />
              {weight}%
            </label>
            <button aria-label="移除参考图" onClick={() => select(null)}>
              ×
            </button>
          </>
        )}
      </div>
    </section>
  );
}
