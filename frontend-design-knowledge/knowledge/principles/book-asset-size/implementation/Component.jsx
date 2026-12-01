import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [size, setSize] = useState(16),
    [open, setOpen] = useState(false);
  return (
    <section className="fn-lab" aria-label="缩小图标展示尺寸">
      <label>
        显示尺寸 {size}px{" "}
        <input
          type="range"
          min="12"
          max="80"
          value={size}
          onChange={(e) => setSize(+e.target.value)}
        />
      </label>
      <button aria-label="查找档案" onClick={() => setOpen(!open)}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth={avoid ? 0.7 : size < 24 ? 3 : 1.8}
        >
          <circle cx="13" cy="13" r="9" />
          <path d="m20 20 9 9" />
          {(avoid || size >= 24) && <circle cx="13" cy="13" r="7" />}
        </svg>
      </button>
      {open && (
        <label>
          检索 <input autoFocus />
        </label>
      )}
    </section>
  );
}
