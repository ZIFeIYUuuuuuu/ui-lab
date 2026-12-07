import React, { useState, useRef, useLayoutEffect } from "react";
export default function Specimen({ avoid = false }) {
  const [hue, setHue] = useState(150),
    [ratio, setRatio] = useState(""),
    card = useRef(null);
  useLayoutEffect(() => {
    function lum(rgb) {
      const [r, g, b] = rgb
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const s = getComputedStyle(card.current),
      a = lum(s.color),
      b = lum(s.backgroundColor);
    setRatio(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2));
  }, [hue, avoid]);
  return (
    <>
      <label>
        色相 {hue}°{" "}
        <input
          type="range"
          min="0"
          max="360"
          value={hue}
          onChange={(e) => setHue(+e.target.value)}
        />
      </label>
      <div style={{ display: "flex" }}>
        {[93, 76, 55, 35, 19].map((l, i) => (
          <i
            key={l}
            title={l + "%"}
            style={{
              flex: 1,
              height: 26,
              background: `hsl(${avoid ? (hue + i * 44) % 360 : hue} ${avoid ? 33 : 45 + Math.abs(50 - l) * 0.6}% ${l}%)`,
            }}
          />
        ))}
      </div>
      <div
        ref={card}
        className="fn-paper"
        style={{
          backgroundColor: `hsl(${hue} 44% 93%)`,
          color: `hsl(${hue} 43% ${avoid ? 61 : 21}%)`,
        }}
      >
        已保存 · 正文与表面<output>文字对比 {ratio} ∶ 1</output>
      </div>
    </>
  );
}
