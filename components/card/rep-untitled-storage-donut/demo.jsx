import React, { useState } from "react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [clean, clear] = useState(false),
    sizes = [48, 26, clean ? 0 : 12, clean ? 26 : 14],
    colors = ["#6941c6", "#b692f6", "#f79009", "#eaecf0"],
    labels = ["Documents", "Media", "Temporary", "Free space"];
  return (
    <main className="untitled-storage-donut">
      <header className="spread">
        <h2>Storage</h2>
        <span className="chip">100 GB plan</span>
      </header>
      <section className="row wrap">
        <div className="ring">
          <svg viewBox="0 0 120 120">
            {sizes.map((n, i) => (
              <circle
                key={i}
                cx="60"
                cy="60"
                r="49"
                pathLength="100"
                stroke={colors[i]}
                fill="none"
                strokeWidth={active === i ? 15 : 10}
                strokeDasharray={Math.max(0, n - 0.55) + " 100"}
                strokeDashoffset={-sizes.slice(0, i).reduce((a, b) => a + b, 0)}
                onPointerEnter={() => setActive(i)}
              />
            ))}
          </svg>
          <div>
            <h2>{sizes[active]} GB</h2>
            <small>{labels[active]}</small>
          </div>
        </div>
        <div className="grow">
          {labels.map((v, i) => (
            <button
              key={v}
              className="spread"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <i style={{ background: colors[i] }} />
              {v}
              <b>{sizes[i]}%</b>
            </button>
          ))}
        </div>
      </section>
      <button
        className="primary"
        disabled={clean}
        onClick={() => {
          clear(true);
          setActive(3);
        }}
      >
        {clean ? "12 GB freed" : "Clean up 12 GB"}
      </button>
    </main>
  );
}
