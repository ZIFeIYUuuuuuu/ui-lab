import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [open, setOpen] = useState(false),
    [slow, setSlow] = useState(false);
  return (
    <>
      <div className="fn-controls">
        <button onClick={() => setOpen(!open)}>反向切换</button>
        <label>
          <input
            type="checkbox"
            checked={slow}
            onChange={(e) => setSlow(e.target.checked)}
          />
          慢放
        </label>
      </div>
      <div style={{ height: 52, background: "#e0e6d9", position: "relative" }}>
        <div
          key={avoid ? String(open) : "panel"}
          style={{
            position: "absolute",
            width: "28%",
            height: "100%",
            background: "#326953",
            left: open ? "72%" : "0%",
            transition: `left ${slow ? 1400 : 260}ms ${open ? "ease-out" : "ease-in-out"}`,
            animation: avoid
              ? `${open ? "fn-jump-right" : "fn-jump-left"} ${slow ? 1400 : 260}ms ease-in both`
              : undefined,
          }}
        />
      </div>
      <output>{open ? "目标在右侧" : "目标在左侧"}</output>
    </>
  );
}
