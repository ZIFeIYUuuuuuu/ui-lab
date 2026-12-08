import React, { useState } from "react";
const states = ["思考中", "生成界面", "校验完成"];
export default function TextShimmerWave() {
  const [state, setState] = useState(0),
    [speed, setSpeed] = useState(2);
  return (
    <section className="shimmer-panel">
      <strong role="status" style={{ animationDuration: speed + "s" }}>
        {states[state]}
      </strong>
      <div>
        {states.map((s, i) => (
          <button
            key={s}
            aria-pressed={state === i}
            onClick={() => setState(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <label>
        流光周期{" "}
        <input
          type="range"
          min=".6"
          max="4"
          step=".1"
          value={speed}
          onChange={(e) => setSpeed(+e.target.value)}
        />
        <output>{speed.toFixed(1)} s</output>
      </label>
    </section>
  );
}
