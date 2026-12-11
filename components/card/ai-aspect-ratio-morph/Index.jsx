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

export default function AIAspectRatioMorph() {
  const [tone, setTone] = useState(0);
  const ratios = [
    [1, 1],
    [16, 9],
    [9, 16],
    [4, 3],
  ];
  const [w, h] = ratios[tone];
  return (
    <section className="grid justify-items-center gap-3">
      <div className="grid h-[min(54vh,240px)] place-items-center">
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 230, damping: 23 }}
          className="relative overflow-hidden rounded-xl"
          style={{ height: "min(54vh,240px)", aspectRatio: w / h }}
        >
          <Art />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right,transparent 98%,#fff9 98%),linear-gradient(to bottom,transparent 98%,#fff9 98%)",
              backgroundSize: "33.333% 33.333%",
            }}
          />
          <span className="absolute bottom-2 left-2 rounded bg-black/45 px-2 text-xs text-white">
            {Math.round((1440 * w) / Math.max(w, h))} ×{" "}
            {Math.round((1440 * h) / Math.max(w, h))}
          </span>
        </motion.div>
      </div>
      <div className="flex gap-2">
        {ratios.map(([a, b], i) => (
          <button
            key={a}
            aria-pressed={tone === i}
            className={tone === i ? primary : pill}
            onClick={() => setTone(i)}
          >
            {a}:{b}
          </button>
        ))}
      </div>
    </section>
  );
}
