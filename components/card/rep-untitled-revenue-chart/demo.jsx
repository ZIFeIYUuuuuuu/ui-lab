import React, { useState } from "react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const [point, pick] = useState(7),
    values = [
      [20, 28, 24, 39, 35, 49, 43, 60, 51, 59, 68, 76],
      [12, 18, 33, 28, 41, 37, 50, 55, 48, 70, 66, 83],
      [8, 23, 21, 30, 25, 45, 54, 49, 62, 59, 80, 91],
    ][active],
    x = point * 50,
    y = 200 - values[point] * 2,
    path = values
      .map((v, i) => (i ? "L" : "M") + i * 50 + " " + (200 - v * 2))
      .join(" "),
    label = (i) =>
      [
        "Day " + (i * 2 + 1),
        "Week " + (i + 1),
        "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[i],
      ][active];
  return (
    <main className="untitled-revenue-chart">
      <header className="spread wrap">
        <div>
          <p>Net revenue</p>
          <h1>${values[11]},000</h1>
        </div>
        <div className="border">
          {["Month", "Quarter", "Year"].map((v, i) => (
            <button
              key={v}
              className={active === i ? "selected" : ""}
              onClick={() => setActive(i)}
            >
              {v}
            </button>
          ))}
        </div>
      </header>
      <section
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pick(
            Math.min(
              11,
              Math.max(0, Math.round((11 * (e.clientX - r.left)) / r.width)),
            ),
          );
        }}
      >
        <svg
          key={active}
          className="fade"
          viewBox="0 0 550 200"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="g" x2="0" y2="1">
              <stop stopColor="#8957ec" stopOpacity=".3" />
              <stop offset="1" stopColor="#8957ec" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 50, 100, 150, 200].map((v) => (
            <path key={v} d={"M0 " + v + "h550"} stroke="#eee" />
          ))}
          <path d={path + " L550 200 H0Z"} fill="url(#g)" />
          <path d={path} stroke="#7f56d9" strokeWidth="3" fill="none" />
          <path
            d={"M" + x + " 0v200 M0 " + y + "h550"}
            stroke="#9873cd"
            strokeDasharray="4 3"
          />
          <circle
            cx={x}
            cy={y}
            r="5"
            fill="#6941c6"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
        <aside
          style={{
            left: "clamp(48px," + x / 5.5 + "%,100% - 48px)",
            top: y + "px",
          }}
        >
          {label(point)} · ${values[point]}k
        </aside>
      </section>
      <div className="spread">
        {[0, 3, 6, 9, 11].map((i) => (
          <small key={i}>{label(i)}</small>
        ))}
      </div>
    </main>
  );
}
