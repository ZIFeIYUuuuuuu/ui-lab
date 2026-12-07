import {
  ColorWheel,
  ColorWheelTrack,
  ColorThumb,
  parseColor,
} from "react-aria-components";
import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [hue, setHue] = useState(162);
  const [light, setLight] = useState(82),
    s = avoid ? 40 : Math.min(85, 40 + Math.abs(light - 50) * 0.9);
  return (
    <section className="fn-lab" aria-label="调节明度并比较补偿前后的色样">
      <ColorWheel
        aria-label="色相选择盘"
        value={parseColor("hsl(" + hue + ", 80%, 50%)")}
        onChange={(c) =>
          setHue(Math.round(c.toFormat("hsl").getChannelValue("hue")))
        }
      >
        <ColorWheelTrack
          style={({ defaultStyle }) => ({
            ...defaultStyle,
            width: 120,
            height: 120,
          })}
        />
        <ColorThumb
          style={{ width: 14, height: 14, border: "2px solid #111" }}
        />
      </ColorWheel>
      <label>
        明度{" "}
        <input
          type="range"
          min="8"
          max="92"
          value={light}
          onChange={(e) => setLight(+e.target.value)}
        />
      </label>
      <div className="fn-row">
        {[50, light].map((l, i) => (
          <div
            key={i}
            style={{
              height: 48,
              flex: 1,
              background: "hsl(" + hue + " " + (i ? s : 40) + "% " + l + "%)",
            }}
          />
        ))}
      </div>
      <output>
        H {hue}° · S {Math.round(s)}% · L {light}%
      </output>
    </section>
  );
}
