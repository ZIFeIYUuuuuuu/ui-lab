import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [size, setSize] = useState(15),
    [pad, setPad] = useState(12),
    [count, setCount] = useState(0);
  return (
    <section className="fn-lab" aria-label="分别调整字号与点击内距">
      <label>
        字号{" "}
        <input
          type="range"
          min="12"
          max="24"
          value={size}
          onChange={(e) => setSize(+e.target.value)}
        />
      </label>
      <label>
        内距{" "}
        <input
          type="range"
          min="2"
          max="24"
          value={pad}
          onChange={(e) => setPad(+e.target.value)}
        />
      </label>
      <button
        style={{ fontSize: size, padding: avoid ? size / 4 : pad }}
        onClick={() => setCount(count + 1)}
      >
        盖章 · {count}
      </button>
    </section>
  );
}
