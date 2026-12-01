import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [item, setItem] = useState("木刻"),
    [saved, setSaved] = useState("");
  return (
    <section className="fn-lab" aria-label="选择封面并确认投票">
      <div className="fn-row">
        {["木刻", "丝印"].map((s) => (
          <button
            key={s}
            aria-pressed={item === s}
            style={{
              background: avoid ? "#a22e56" : "#e4ece4",
              color: avoid ? "white" : "#294635",
            }}
            onClick={() => setItem(s)}
          >
            {item === s ? "✓ " : ""}
            {s}
          </button>
        ))}
      </div>
      <p>你选择了「{item}」封面。</p>
      <button className="fn-primary" onClick={() => setSaved(item)}>
        确认投票
      </button>
      <output>{saved && "已投给 " + saved}</output>
    </section>
  );
}
