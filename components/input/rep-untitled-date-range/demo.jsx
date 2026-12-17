import React, { useState } from "react";
export default function Demo() {
  const [active, setActive] = useState(0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = (n) =>
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + n),
    start =
      active === 2
        ? new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1)
        : day(active ? -29 : -6),
    [offset, move] = useState(0),
    date = (n) => new Date(today.getFullYear(), today.getMonth() + offset, n),
    fmt = (d) =>
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <main className="untitled-date-range">
      <header>
        <h2>
          {fmt(start)} – {fmt(today)}
        </h2>
        <small>Reporting period · through today</small>
      </header>
      {["Last 7 days", "Last 30 days", "This quarter"].map((v, i) => (
        <button
          className={active === i ? "primary" : ""}
          key={v}
          onClick={() => {
            setActive(i);
            move(0);
          }}
        >
          {v}
        </button>
      ))}
      <section className="spread">
        <button aria-label="Previous month" onClick={() => move(offset - 1)}>
          ←
        </button>
        <b>
          {date(1).toLocaleString("en-US", { month: "long", year: "numeric" })}
        </b>
        <button aria-label="Next month" onClick={() => move(offset + 1)}>
          →
        </button>
      </section>
      <div key={offset} className="fade">
        {"Su Mo Tu We Th Fr Sa".split(" ").map((v) => (
          <small key={v}>{v}</small>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const v = date(i + 1 - date(1).getDay());
          return (
            <span
              key={i}
              className={
                +v === +start || +v === +today
                  ? "primary"
                  : v >= start && v <= today
                    ? "selected"
                    : v.getMonth() !== date(1).getMonth()
                      ? "muted"
                      : ""
              }
            >
              {v.getDate()}
            </span>
          );
        })}
      </div>
    </main>
  );
}
