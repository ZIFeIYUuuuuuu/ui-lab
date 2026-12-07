import React, { useLayoutEffect, useRef, useState } from "react";
import { Button, ColorPicker, Switch } from "antd";
import "./styles.css";
function luminance(channels) {
  return channels.reduce((total, byte, i) => {
    const srgb = byte / 255;
    return (
      total +
      [0.2126, 0.7152, 0.0722][i] *
        (srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
export default function CompositeContrastLab({ avoid = false }) {
  const [color, setColor] = useState("#a8c8b8b8"),
    [dark, setDark] = useState(false),
    [ratio, setRatio] = useState(null);
  const panel = useRef(null),
    host = useRef(null);
  useLayoutEffect(() => {
    const read = (el, prop) =>
      getComputedStyle(el)
        [prop].match(/[\d.]+/g)
        .map(Number);
    const top = read(panel.current, "backgroundColor"),
      under = read(host.current, "backgroundColor"),
      ink = read(panel.current, "color");
    const alpha = top[3] ?? 1;
    const blended = top
      .slice(0, 3)
      .map((c, i) => c * alpha + under[i] * (1 - alpha));
    const a = luminance(blended),
      b = luminance(ink.slice(0, 3));
    setRatio(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2));
  }, [color, dark, avoid]);
  return (
    <section className="fn-lab">
      <div className="fn-controls">
        <ColorPicker
          value={color}
          onChange={(v) => setColor(v.toHexString())}
          presets={[
            {
              label: "校样色",
              colors: ["#a8c8b8b8", "#23473899", "#ebe8d1cc"],
            },
          ]}
        >
          <Button>更换底色</Button>
        </ColorPicker>
        <label>
          <Switch checked={dark} onChange={setDark} /> 墨绿底板
        </label>
      </div>
      <div
        ref={host}
        style={{ padding: 15, backgroundColor: dark ? "#18332e" : "#fff" }}
      >
        <article
          ref={panel}
          style={{
            padding: 16,
            color: avoid ? "#888" : "#18241c",
            backgroundColor: color,
          }}
        >
          请核对付印日期
        </article>
      </div>
      <output>
        {ratio}:1 · 前景与实际合成底色 {color}
      </output>
    </section>
  );
}
