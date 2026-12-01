import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const names = ["封面", "内页", "书脊"],
    [target, setTarget] = useState(names[0]),
    [colors, setColors] = useState({});
  return (
    <section className="fn-lab" aria-label="选中一个对象后调整强调色">
      <div className="fn-row">
        {names.map((s) => (
          <button
            key={s}
            aria-pressed={s === target}
            style={{
              borderBottom:
                "5px solid " + (colors[avoid ? "all" : s] || "#95a398"),
            }}
            onClick={() => setTarget(s)}
          >
            {s}
          </button>
        ))}
      </div>
      <label>
        为 {target} 选色{" "}
        <select
          value={colors[avoid ? "all" : target] || "#95a398"}
          onChange={(e) =>
            setColors({ ...colors, [avoid ? "all" : target]: e.target.value })
          }
        >
          <option value="#95a398">中性</option>
          <option value="#a34e32">陶土</option>
          <option value="#236353">松绿</option>
        </select>
      </label>
    </section>
  );
}
