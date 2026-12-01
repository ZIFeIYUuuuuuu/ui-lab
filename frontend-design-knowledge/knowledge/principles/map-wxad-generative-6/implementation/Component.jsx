import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [seed, setSeed] = useState(13),
    [round, setRound] = useState(0);
  const tiles = React.useMemo(() => {
    let x = seed >>> 0;
    return Array.from({ length: 40 }, () => {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const v = avoid ? Math.random() : x / 4294967296;
      return [Math.floor(v * 4) * 15, v > 0.5 ? "#29604d" : "#caa462"];
    });
  }, [seed, round, avoid]);
  return (
    <section className="fn-lab" aria-label="改变生成种子">
      <label>
        种子{" "}
        <input
          type="number"
          value={seed}
          onChange={(e) => setSeed(Number(e.target.value))}
        />
      </label>
      <button onClick={() => setRound(round + 1)}>重新排印</button>
      <svg viewBox="0 0 200 90" aria-label="生成印花">
        {tiles.map(([angle, color], i) => (
          <rect
            key={i}
            x="-7"
            y="-7"
            width="14"
            height="14"
            fill={color}
            transform={`translate(${12 + (i % 10) * 19} ${12 + Math.floor(i / 10) * 20}) rotate(${angle})`}
          />
        ))}
      </svg>
    </section>
  );
}
