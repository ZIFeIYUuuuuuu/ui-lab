import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [size, setSize] = useState(18),
    Heading = avoid ? "p" : "h3";
  return (
    <section className="fn-lab" aria-label="调整副标题视觉重量">
      <label>
        标题字号{" "}
        <input
          type="range"
          min="14"
          max="28"
          value={size}
          onChange={(e) => setSize(+e.target.value)}
        />
      </label>
      <section className="fn-paper">
        <Heading style={{ fontSize: size, fontWeight: 700 }}>装订方式</Heading>
        <p>用两枚订针把折页固定在书脊。</p>
      </section>
    </section>
  );
}
