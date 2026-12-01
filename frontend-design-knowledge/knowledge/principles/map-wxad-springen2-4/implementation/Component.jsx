import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="fn-lab" aria-label="展开折叠面板">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        印刷参数 {open ? "−" : "+"}
      </button>
      <div
        style={{
          border:
            open && !avoid ? "2px solid #486b50" : "2px solid transparent",
          padding: open && !avoid ? 14 : 0,
        }}
      >
        {open && <p>铜版纸 · 四色胶印 · 150 g/m²</p>}
      </div>
      <small>交付记录</small>
    </section>
  );
}
