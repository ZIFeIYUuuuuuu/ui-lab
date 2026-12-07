import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [w, setW] = useState(330),
    [done, setDone] = useState(false);
  return (
    <>
      <label>
        可用宽度{" "}
        <input
          type="range"
          min="170"
          max="500"
          value={w}
          onChange={(e) => setW(+e.target.value)}
        />
      </label>
      <div style={{ maxWidth: w, overflow: "auto" }}>
        <article
          className="fn-paper"
          style={{
            width: avoid ? 480 : "100%",
            maxWidth: avoid ? "none" : 370,
            padding: avoid ? 30 : w < 260 ? 10 : 18,
            boxShadow: avoid ? "none" : "0 2px 7px #1b322422",
          }}
        >
          <header
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <h3>校样 B</h3>
            <small>第 3 稿</small>
          </header>
          <p>封面字距已调整。</p>
          <button onClick={() => setDone(!done)}>
            {done ? "撤销归档" : "归档校样"}
          </button>
        </article>
      </div>
    </>
  );
}
