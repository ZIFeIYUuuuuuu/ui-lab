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

export default function NanoBananaEditSweep() {
  const [tone, setTone] = useState(0);
  const [run, setRun] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [compare, setCompare] = useState(false);
  return (
    <section>
      <div
        style={{ width: "min(82vw, 490px)", height: "min(58vh, 270px)" }}
        className={frame}
      >
        <Art tone={compare ? 0 : previous} />
        {!compare && (
          <motion.div
            className="absolute inset-0"
            key={run}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 0.85, ease: "linear" }}
          >
            <Art tone={tone} />
          </motion.div>
        )}
        {!compare && (
          <motion.div
            key={"light" + run}
            className="absolute inset-y-0 w-4 bg-white/55 text-white shadow-[0_0_18px_white]"
            initial={{ left: "-5%" }}
            animate={{ left: "105%" }}
            transition={{ duration: 0.85, ease: "linear" }}
          >
            ✦
          </motion.div>
        )}
      </div>
      <div className="mt-2 flex justify-center gap-1">
        {["晨雾蓝调", "落日柔光", "极夜星海"].map((name, i) => (
          <button
            key={name}
            className={tone === i && !compare ? primary : pill}
            onClick={() => {
              setPrevious(compare ? 0 : tone);
              setTone(i);
              setCompare(false);
              setRun(run + 1);
            }}
          >
            {name}
          </button>
        ))}
        <button className={pill} onClick={() => setCompare(!compare)}>
          {compare ? "返回效果" : "对比原图"}
        </button>
      </div>
    </section>
  );
}
