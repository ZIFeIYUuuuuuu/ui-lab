import React, { useState } from "react";
import "./styles.css";
export default function BorderTrailCard() {
  const [fast, speed] = useState(false),
    [wide, width] = useState(false);
  return (
    <article
      className="bt-card"
      style={{
        "--duration": fast ? "3s" : "8s",
        "--beam": wide ? "80px" : "44px",
      }}
    >
      <div className="bt-track" aria-hidden="true">
        <i />
      </div>
      <small>◈　Motion Primitives</small>
      <h2>边框流光</h2>
      <footer>
        <button aria-pressed={fast} onClick={() => speed(!fast)}>
          速度 · {fast ? "快速" : "舒缓"}
        </button>
        <button aria-pressed={wide} onClick={() => width(!wide)}>
          光束 · {wide ? "宽" : "窄"}
        </button>
      </footer>
    </article>
  );
}
