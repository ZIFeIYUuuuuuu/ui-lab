import React, { useState } from "react";
import "./style.css";

const controls = [
  { label: "Outer radius", min: 4, max: 64 },
  { label: "Inner radius", min: 2, max: 40 },
  { label: "Padding", min: 2, max: 24 },
];

export default function CornerStudy({ onChange }) {
  const [[inner, padding], setPair] = useState([12, 8]);
  const values = [inner + padding, inner, padding];
  function change(index, value) {
    let nextInner = inner,
      nextPadding = padding;
    if (index === 0) {
      nextInner = Math.min(40, Math.max(2, value - padding));
      nextPadding = value - nextInner;
    } else if (index === 1) nextInner = value;
    else nextPadding = value;
    setPair([nextInner, nextPadding]);
    onChange?.({ inner: nextInner, padding: nextPadding, outer: nextInner + nextPadding });
  }
  return (
    <section className="corner-study" aria-label="Concentric corners">
      <div className="corner-preview">
        <div className="outer-radius" style={{ borderRadius: inner + padding, padding }}>
          <div className="inner-radius" style={{ borderRadius: inner }} />
        </div>
      </div>
      <div className="corner-settings">
        {controls.map(({ label, min, max }, index) => {
          const amount = values[index];
          return (
            <label key={label}>
              <span>
                {label}
                <output>{amount}px</output>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                value={amount}
                aria-label={label}
                style={{ "--fill": ((amount - min) / (max - min)) * 100 + "%" }}
                onChange={(event) => change(index, event.target.valueAsNumber)}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
