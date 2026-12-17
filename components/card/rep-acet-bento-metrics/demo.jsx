import React, { useState, useEffect } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
export default function Demo() {
  const [t, set] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const id = setInterval(() => set((n) => n + 1), 1100);
    return () => clearInterval(id);
  }, []);
  const values = Array.from({ length: 22 }, (_, j) =>
    Math.round(
      1320 + 350 * Math.sin((j + t) * 0.5) + 320 * Math.sin((j + t) * 4),
    ),
  );
  return (
    <section className="rep-acet-bento-metrics">
      <header className="row">
        <Icon.Activity /> Edge monitor{" "}
        <span className="pill">
          <i className="dot" /> Live
        </span>
      </header>
      <article className="panel">
        <p>Requests / sec</p>
        <h2>{values.at(-1).toLocaleString()}</h2>
        <div className="bars">
          {values.map((v, j) => (
            <b key={j} style={{ height: v / 21 + "%" }} />
          ))}
        </div>
      </article>
      <aside className="panel">
        <div className="radar">
          <i />
          <i />
          <i />
        </div>
        <small>3 regions online</small>
      </aside>
      <footer className="panel">
        {[0, 1, 2].map((j) => (
          <div className="row" key={j}>
            <i className="dot" />
            {["Tokyo", "Frankfurt", "Virginia"][(t + j) % 3]}
            <small>200 OK　 {12 + (values[j] % 23)} ms</small>
          </div>
        ))}
      </footer>
    </section>
  );
}
