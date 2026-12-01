import React, { useState, useId } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [value, setValue] = useState("W i · 环形文字 · III");
  const uid = useId();
  return (
    <section className="fn-lab" aria-label="替换环形标题">
      <label>
        环形标题{" "}
        <input value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <svg viewBox="0 0 230 160" role="img" aria-label={value}>
        <defs>
          <path id={uid} d="M 24 122 A 91 91 0 0 1 206 122" />
        </defs>
        <g fontFamily="Georgia,serif" fontSize="19">
          {avoid ? (
            [...value].map((c, i) => (
              <text
                key={i}
                transform={`rotate(${-90 + (180 * (i + 0.5)) / value.length} 115 122)`}
                x="115"
                y="31"
              >
                {c}
              </text>
            ))
          ) : (
            <text>
              <textPath href={"#" + uid} startOffset="50%" textAnchor="middle">
                {value}
              </textPath>
            </text>
          )}
        </g>
      </svg>
    </section>
  );
}
