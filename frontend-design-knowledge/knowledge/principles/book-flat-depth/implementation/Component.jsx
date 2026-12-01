import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [down, setDown] = useState(false);
  return (
    <section className="fn-lab" aria-label="按下硬边按钮">
      <button
        aria-pressed={down}
        style={{
          background: "#e7efdd",
          transform: down && !avoid ? "translateY(3px)" : "none",
          boxShadow: avoid ? "none" : down ? "0 1px #456343" : "0 4px #456343",
        }}
        onClick={() => setDown(!down)}
      >
        {down ? "已压印" : "压印"}
      </button>
    </section>
  );
}
