import React, { useState } from "react";
import { motion } from "motion/react";
const surface =
  "relative rounded-2xl border border-[#dadce0] bg-white shadow-[0_2px_8px_#20212409] text-left";
function Art({ wire = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 132"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      style={{ background: wire ? "white" : "#e8f0fe" }}
      stroke={wire ? "#9aa0a6" : "none"}
    >
      <circle cx="235" cy="32" r="18" fill={wire ? "none" : "white"} />
      <path
        d="M-10 105Q48 25 107 76T224 64T340 88V140H-10Z"
        fill={wire ? "none" : "#a9c7f6"}
      />
      <path
        d="M-12 124Q67 61 141 97T335 63V140H-12Z"
        fill={wire ? "none" : "#1a73e8"}
      />
    </svg>
  );
}
export default function BeforeAfterCompareCard() {
  const [value, setValue] = useState(50);
  return (
    <section className={surface + " w-88 overflow-hidden"}>
      <div className="relative h-36">
        <Art wire />
        <div
          className="absolute inset-0"
          style={{ clipPath: "inset(0 " + (100 - value) + "% 0 0)" }}
        >
          <Art />
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-[#1a73e8]"
          style={{ left: value + "%" }}
        >
          <span className="absolute top-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border border-[#1a73e8] bg-white text-[#1a73e8]">
            ↔
          </span>
        </div>
        <input
          aria-label="成品稿显示比例"
          type="range"
          value={value}
          onChange={(e) => setValue(+e.target.value)}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
        <span className="pointer-events-none absolute inset-0 in-[div:focus-within]:ring-2 ring-inset ring-[#1a73e8]" />
      </div>
      <div className="flex justify-between px-4 py-3 text-sm">
        <span>成品稿</span>
        <span>线框稿</span>
      </div>
    </section>
  );
}
