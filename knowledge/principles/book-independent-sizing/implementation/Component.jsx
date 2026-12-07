import React, { useState } from "react";
import { AngleSlider, Radio } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function IndependentSizingDial({ avoid = false }) {
  const [axis, setAxis] = useState("字号"),
    [size, setSize] = useState(16),
    [pad, setPad] = useState(12);
  const value = axis === "字号" ? size : pad;
  return (
    <DemoTheme>
      <section className="fn-lab">
        <Radio.Group label="调节对象" value={axis} onChange={setAxis}>
          {["字号", "内距"].map((s) => (
            <Radio key={s} value={s} label={s} />
          ))}
        </Radio.Group>
        <AngleSlider
          aria-label="尺寸校准"
          value={value * 10}
          onChange={(v) =>
            (axis === "字号" ? setSize : setPad)(
              Math.max(1, Math.round(v / 10)),
            )
          }
        />
        <button style={{ fontSize: size, padding: avoid ? size / 2 : pad }}>
          盖章
        </button>
        <output>
          字号 {size}px · 内距 {avoid ? size / 2 : pad}px
        </output>
      </section>
    </DemoTheme>
  );
}
