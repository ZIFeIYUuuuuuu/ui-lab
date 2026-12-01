import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [value, setValue] = useState(8),
    options = avoid
      ? Array.from({ length: 29 }, (_, i) => i + 4)
      : [4, 8, 12, 20, 32];
  return (
    <section className="fn-lab" aria-label="为操作控件选择间距尺度">
      <label>
        按钮内距{" "}
        <select value={value} onChange={(e) => setValue(+e.target.value)}>
          {options.map((v) => (
            <option key={v} value={v}>
              {v}px
            </option>
          ))}
        </select>
      </label>
      <button
        style={{ padding: value }}
        onClick={() =>
          setValue(options[(options.indexOf(value) + 1) % options.length])
        }
      >
        下一档
      </button>
      <output>
        {options.length} 个可选值 · 当前 {value}px
      </output>
    </section>
  );
}
