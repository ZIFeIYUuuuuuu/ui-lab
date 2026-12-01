import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [value, setValue] = useState(50);
  return (
    <section className="fn-lab" aria-label="移动图像对比线">
      <div style={{ position: "relative", height: 180, overflow: "hidden" }}>
        {[0, 1].map((i) => (
          <img
            key={i}
            alt={i ? "黑白版本" : "彩色原图"}
            src="/grace-hopper.jpg"
            style={{
              position: "absolute",
              inset: 0,
              width: i && avoid ? value + "%" : "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 25%",
              filter: i ? "grayscale(1)" : undefined,
              clipPath:
                i && !avoid ? `inset(0 ${100 - value}% 0 0)` : undefined,
            }}
          />
        ))}
      </div>
      <label>
        揭示比例 {value}%{" "}
        <input
          type="range"
          value={value}
          onChange={(e) => setValue(+e.target.value)}
        />
      </label>
    </section>
  );
}
