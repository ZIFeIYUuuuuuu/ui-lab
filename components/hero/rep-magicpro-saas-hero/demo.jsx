import React, { useState, useId } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const [active, set] = useState(false);
  const id = useId(),
    points = Array.from({ length: 71 }, (_, j) =>
      [
        j * 10,
        105 -
          j * 1.18 +
          12 * Math.sin(j * (active ? 0.41 : 0.23)) +
          Math.sin(j * 2) * 7 +
          Math.cos(j * 0.88) * 7,
      ].join(","),
    ).join(" ");
  return (
    <section className="rep-magicpro-saas-hero">
      <span className="pill">
        <i className="dot" /> Pulse 2.0　·　Now live ↗
      </span>
      <h1>
        Know what
        <br />
        drives growth.
      </h1>
      <p>See every signal in one analytics workspace.</p>
      <article className="panel">
        <header className="row">
          <Icon.ChartNoAxesCombined /> Pulse　<small>/　Overview</small>
          <button className="pill" onClick={() => set(!active)}>
            {active ? "30 days" : "7 days"} <Icon.ChevronDown size={14} />
          </button>
        </header>
        <div className="row">
          {["Visitors", "Sessions", "Conversion"].map((x, j) => (
            <aside key={x}>
              <small>{x}</small>
              <h2>
                {
                  (active
                    ? ["84,281", "156k", "6.8%"]
                    : ["18,650", "34,819", "5.4%"])[j]
                }
              </h2>
            </aside>
          ))}
        </div>
        <svg viewBox="0 0 700 130" preserveAspectRatio="none">
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="#9975ff" stopOpacity=".5" />
              <stop offset="1" stopColor="#8261ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            fill={"url(#" + id + ")"}
            points={"0,130 " + points + " 700,130"}
          />
          <polyline
            fill="none"
            stroke="#b294ff"
            strokeWidth="2"
            points={points}
          />
        </svg>
      </article>
    </section>
  );
}
