import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [warm, setWarm] = useState(true),
    h = warm ? 35 : 215;
  const colors = [95, 85, 65, 40, 20].map(
    (l, i) =>
      "hsl(" +
      (avoid && i % 2 ? (h + 180) % 360 : h) +
      " " +
      (i === 0 ? 18 : 11) +
      "% " +
      l +
      "%)",
  );
  return (
    <section className="fn-lab" aria-label="切换暖灰和冷灰表面">
      <label>
        <input
          type="checkbox"
          checked={warm}
          onChange={(e) => setWarm(e.target.checked)}
        />
        暖灰
      </label>
      <div className="fn-row">
        {colors.map((c) => (
          <i key={c} style={{ flex: 1, height: 38, background: c }} />
        ))}
      </div>
      <div
        style={{
          padding: 14,
          background: colors[0],
          border: "2px solid " + colors[1],
          color: colors[4],
        }}
      >
        纸样编号 · 036
      </div>
    </section>
  );
}
