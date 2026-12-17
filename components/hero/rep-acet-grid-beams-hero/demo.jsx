import React, { useState } from "react";
import "./styles.css";
export default function Demo() {
  const [active, set] = useState(false);
  return (
    <section className="rep-acet-grid-beams-hero">
      <article
        onPointerMove={(e) =>
          e.currentTarget.style.setProperty(
            "--shift",
            (e.clientX / innerWidth - 0.5) * 55 + "px",
          )
        }
      >
        {Array.from({ length: 18 }, (_, j) => (
          <i
            key={j}
            style={{
              left: ((j * 7) % 17) * 56,
              top: ((j * 5) % 9) * 56,
              animationDelay: -j * 0.53 + "s",
            }}
          />
        ))}
        <div className="pill">
          <b className="dot" />
          Edge network online
        </div>
        <h1>
          Deploy at the
          <br />
          speed of light.
        </h1>
        <p>One global runtime. Every region within reach.</p>
        <button className="cta" onClick={() => set(!active)}>
          {active ? "Back to overview" : "Explore regions  ↗"}
        </button>
        {active && <aside>London 12 ms · Tokyo 16 ms · Paris 8 ms</aside>}
      </article>
    </section>
  );
}
