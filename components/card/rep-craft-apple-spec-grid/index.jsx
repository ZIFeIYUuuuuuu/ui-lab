import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
export default function Widget() {
  const [n, set] = state(0);
  return (
    <section className="craft-apple-spec-grid">
      <nav>
        {["M4 Pro", "M4 Max"].map((x, i) => (
          <button key={x} aria-pressed={n === i} onClick={() => set(i)}>
            {x}
          </button>
        ))}
      </nav>
      <div className="grid" key={n}>
        {[
          [n ? "M4 Max" : "M4 Pro", "Apple silicon"],
          [n ? 16 : 14, "CPU cores"],
          [n ? 40 : 20, "GPU cores"],
          [n ? "546 GB/s" : "273 GB/s", "Memory bandwidth"],
        ].map(([value, name], i) => (
          <article
            key={name}
            style={{ animationDelay: i * 45 + "ms" }}
            className="pop"
          >
            <b>{value}</b>
            {name}
          </article>
        ))}
      </div>
    </section>
  );
}
