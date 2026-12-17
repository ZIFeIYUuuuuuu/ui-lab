import React, { useState } from "react";
import "./styles.css";
export default function Demo() {
  const [active, set] = useState(false);
  return (
    <section className="rep-acet-spotlight-hero">
      <article
        onPointerMove={(e) =>
          e.currentTarget.style.setProperty(
            "--shift",
            (e.clientX / innerWidth - 0.5) * 55 + "px",
          )
        }
      >
        <i />
        <i />
        <div className="pill">
          <b className="dot" />
          Studio release 2.0
        </div>
        <h1>
          Light shapes
          <br />
          everything.
        </h1>
        <p>A creative space for motion, sound and light.</p>
        <button className="cta" onClick={() => set(!active)}>
          {active ? "Back to overview" : "Explore studio  ↗"}
        </button>
        {active && <aside>01 / Light studies · 02 / Sound design</aside>}
      </article>
    </section>
  );
}
