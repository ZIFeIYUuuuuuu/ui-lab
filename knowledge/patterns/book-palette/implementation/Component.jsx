import React, { useState } from "react";
import { ColorInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function ThemePalette({ avoid = false }) {
  const [brand, setBrand] = useState("#23573c"),
    [neutral, setNeutral] = useState("#414946");
  return (
    <DemoTheme>
      <section className="fn-lab">
        <ColorInput label="品牌色" value={brand} onChange={setBrand} />
        <ColorInput label="中性文字色" value={neutral} onChange={setNeutral} />
        <article
          style={{
            border: "1px solid " + neutral,
            padding: 16,
            color: avoid ? brand : neutral,
          }}
        >
          校样档案 <strong style={{ color: brand }}>提交送印</strong>
        </article>
      </section>
    </DemoTheme>
  );
}
