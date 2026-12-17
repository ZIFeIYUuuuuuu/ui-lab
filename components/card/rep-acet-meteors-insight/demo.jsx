import React, { useState } from "react";
import "./styles.css";
const photos = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Demo() {
  const [active, set] = useState(false);
  return (
    <section className="rep-acet-meteors-insight">
      <article className="panel">
        <img src={photos[0]} alt="Milky Way" />
        <span className="pill">
          <b className="dot" />
          Observatory
        </span>
        {Array.from({ length: 15 }, (_, j) => (
          <i
            key={j}
            style={{ left: 10 + j * 9 + "%", animationDelay: -j * 1.31 + "s" }}
          />
        ))}
        <div>
          <small>ASTRONOMY　 /　 6 MIN READ</small>
          <h2>Chasing the Perseids</h2>
          <p>
            Why Earth lights up each August as it crosses a trail of comet dust.
          </p>
          <button onClick={() => set(!active)}>
            {active ? "Close ↑" : "Field notes ↗"}
          </button>
          {active && (
            <p>
              Look northeast after midnight, away from city lights, for the
              longest visible trails.
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
