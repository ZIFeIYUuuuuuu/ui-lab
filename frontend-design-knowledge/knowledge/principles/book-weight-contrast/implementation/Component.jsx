import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [size, setSize] = useState(30);
  return (
    <section className="fn-lab" aria-label="比较图标与正文的重量">
      <label>
        图标尺寸{" "}
        <input
          type="range"
          min="16"
          max="60"
          value={size}
          onChange={(e) => setSize(+e.target.value)}
        />
      </label>
      <div className="fn-row">
        <span
          aria-hidden="true"
          style={{ fontSize: size, color: avoid ? "#17291b" : "#809186" }}
        >
          ◆
        </span>
        <strong>本周印件</strong>
      </div>
    </section>
  );
}
