import React, { useState, useRef } from "react";
import { Switch } from "@mantine/core";
import { HexColorPicker } from "react-colorful";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function ThemeContrastInspection({ avoid = false }) {
  const [color, set] = useState("#68716c"),
    [dark, toggle] = useState(false);
  const text = useRef(null),
    [ratio, read] = useState(0);
  React.useLayoutEffect(() => {
    const s = getComputedStyle(text.current);
    function lum(v) {
      const c = v
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map((n) => +n / 255)
        .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
      return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
    }
    const a = lum(s.color),
      b = lum(avoid ? "rgb(255,255,255)" : s.backgroundColor);
    read((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
  }, [dark, color, avoid]);
  return (
    <DemoTheme>
      <section>
        <Switch
          label="暗色主题"
          checked={dark}
          onChange={(e) => toggle(e.target.checked)}
        />
        <HexColorPicker aria-label="取样文字颜色" color={color} onChange={set}/>
        <p ref={text} style={{ color, background: dark ? "#202923" : "#fff" }}>
          工作室送印记录
        </p>
        <output>{ratio.toFixed(2)}:1</output>
      </section>
    </DemoTheme>
  );
}
