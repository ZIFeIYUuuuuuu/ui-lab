import React, { useState, useRef, useEffect, useId } from "react";
import "./styles.css";
const presets = {
  墨黑: "#16181D",
  纸白: "#FFFFFF",
  石灰: "#808080",
  鸢紫: "#7154CD",
};
function rgb([h, s, v]) {
  return [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))));
  });
}
function hsv(hex, previousHue) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255);
  const v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const hue = d
    ? 60 * (v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4)
    : previousHue;
  return [(hue + 360) % 360, v ? d / v : 0, v];
}
const format = (value) =>
  "#" +
  rgb(value)
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
export default function TokenPicker({ preview = false, onChange }) {
  const [value, setValue] = useState(() => hsv(presets.鸢紫, 0)),
    [draft, setDraft] = useState(presets.鸢紫);
  const panel = useRef(null),
    id = useId(),
    [h, s, v] = value,
    hex = format(value);
  useEffect(() => {
    if (preview) panel.current.showPopover();
  }, [preview]);
  function update(next) {
    setValue(next);
    setDraft(format(next));
    onChange?.(format(next));
  }
  function point(e) {
    const rect = e.currentTarget.getBoundingClientRect(),
      clamp = (n) => Math.max(0, Math.min(1, n));
    update([
      h,
      clamp((e.clientX - rect.left) / rect.width),
      1 - clamp((e.clientY - rect.top) / rect.height),
    ]);
  }
  const luminance = rgb(value).reduce((sum, c, i) => {
    let n = c / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
  const white = 1.05 / (luminance + 0.05),
    black = (luminance + 0.05) / 0.05;
  return (
    <article className="color token-target">
      <small>Theme / 强调色</small>
      <button
        popoverTarget={id}
        style={{ background: hex, color: white > black ? "white" : "black" }}
      >
        <strong>Aa</strong>
        <span>
          {hex}　{Math.max(white, black).toFixed(2)}:1
        </span>
      </button>
      <section
        className="color token-editor"
        id={id}
        popover="auto"
        ref={panel}
      >
        <small>编辑强调色</small>
        <div
          className="sv"
          aria-label="饱和度与明度"
          style={{ backgroundColor: "hsl(" + h + " 100% 50%)" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
          }}
        >
          <i style={{ left: s * 100 + "%", top: (1 - v) * 100 + "%" }} />
        </div>
        <input
          aria-label="色相"
          type="range"
          max="359"
          value={h}
          onChange={(e) => update([+e.target.value, s, v])}
        />
        <label>
          HEX{" "}
          <input
            value={draft}
            aria-invalid={!/^#[0-9a-f]{6}$/i.test(draft)}
            onChange={(e) => {
              let str = e.target.value;
              setDraft(str);
              if (/^#[0-9a-f]{6}$/i.test(str)) update(hsv(str, h));
            }}
          />
        </label>
        <div className="chips">
          {Object.entries(presets).map(([name, color]) => (
            <button
              key={name}
              title={name}
              aria-label={name}
              style={{ background: color }}
              onClick={() => update(hsv(color, h))}
            />
          ))}
        </div>
      </section>
    </article>
  );
}
