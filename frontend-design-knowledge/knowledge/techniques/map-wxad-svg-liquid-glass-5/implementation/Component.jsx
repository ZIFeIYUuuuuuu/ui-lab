import React, { useState, useId } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const uid = useId(),
    [effects, setEffects] = useState(true),
    supported = CSS.supports("filter", "url(#sample)"),
    active = effects && supported;
  return (
    <section className="fn-lab" aria-label="切换 SVG 滤镜和静态回退">
      <label>
        <input
          type="checkbox"
          checked={effects}
          onChange={(e) => setEffects(e.target.checked)}
        />
        启用位移滤镜
      </label>
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <filter id={uid}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".05"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          height: 110,
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: -12,
            background:
              "repeating-linear-gradient(55deg,#153e32 0 7px,#e2e8ce 8px 17px)",
            filter: active ? "url(#" + uid + ")" : "none",
          }}
        />
        <span
          style={{
            position: "relative",
            padding: "7px 12px",
            background: avoid ? "#ffffff22" : "#f9fbf1",
            filter: active && avoid ? "url(#" + uid + ")" : "none",
          }}
        >
          校样设置
        </span>
      </div>
      <output>{active ? "位移滤镜" : "静态回退"}</output>
    </section>
  );
}
