import React, { useState } from "react";
import "./style.css";
const events = [
  ["Jan", "Private beta", "The first teams join our shared workspace."],
  ["Apr", "Command menu", "Search projects and run actions from one place."],
  [
    "Jul",
    "Live collaboration",
    "Edit documents together and follow teammates in real time.",
  ],
  ["Oct", "Mobile launch", "Take projects and discussions on the go."],
  ["Jan", "Insights", "Track cycle time and spot bottlenecks."],
];
export default function Timeline() {
  const [zoom, scale] = useState(0),
    [active, set] = useState(2);
  const [month, title, copy] = events[active];
  return (
    <main>
      <header>
        Changelog
        <nav>
          {["Year", "Quarter", "Month"].map((label, i) => (
            <button
              key={label}
              aria-pressed={i === zoom}
              onClick={() => scale(i)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <section style={{ "--gap": [20, 35, 60][zoom] + "%" }}>
        <aside
          style={{
            left: zoom ? 50 - active * [20, 35, 60][zoom] + "%" : "10%",
          }}
        >
          {events.map(([m, name], i) => (
            <button
              key={name}
              style={{ left: i * 100 + "%" }}
              aria-label={name}
              aria-pressed={active === i}
              onClick={() => set(i)}
            >
              {zoom === 1 ? "Q" + ((i % 4) + 1) : m}
            </button>
          ))}
        </aside>
      </section>
      <article key={active}>
        <div>
          <button
            aria-label="Previous"
            disabled={!active}
            onClick={() => set(active - 1)}
          >
            ←
          </button>
          <button
            aria-label="Next"
            disabled={active === 4}
            onClick={() => set(active + 1)}
          >
            →
          </button>
        </div>
        <small>
          {month} {active === 4 ? 2026 : 2025}　·　0{active + 1} / 05
        </small>
        <h2>{title}</h2>
        {copy}
      </article>
    </main>
  );
}
