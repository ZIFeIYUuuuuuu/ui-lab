import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [light, setLight] = useState(82),
    s = avoid ? 40 : Math.min(85, 40 + Math.abs(light - 50) * 0.9);
  return (
    <section className="fn-lab" aria-label="调节明度并比较补偿前后的色样">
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
              background: "hsl(162 " + (i ? s : 40) + "% " + l + "%)",
            }}
          />
        ))}
      </div>
      <output>
        H 162° · S {Math.round(s)}% · L {light}%
      </output>
    </section>
  );
}
