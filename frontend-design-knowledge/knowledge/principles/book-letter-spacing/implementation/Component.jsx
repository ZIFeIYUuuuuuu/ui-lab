import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [space, setSpace] = useState(0.09);
  return (
    <section className="fn-lab" aria-label="分别比较全大写标签、标题和正文">
      <label>
        标签字距{" "}
        <input
          type="range"
          min="0"
          max=".2"
          step=".01"
          value={space}
          onChange={(e) => setSpace(+e.target.value)}
        />
      </label>
      <article
        className="fn-paper"
        style={{ letterSpacing: avoid ? space + "em" : "normal" }}
      >
        <small style={{ letterSpacing: space + "em" }}>PRESS NOTES</small>
        <h3 style={{ letterSpacing: avoid ? "inherit" : "-.02em" }}>
          Studio Editions
        </h3>
        <p>
          Reading a complete paragraph reveals spacing that a single label can
          hide.
        </p>
      </article>
    </section>
  );
}
