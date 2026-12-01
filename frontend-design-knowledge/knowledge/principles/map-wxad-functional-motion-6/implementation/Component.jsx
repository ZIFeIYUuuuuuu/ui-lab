import React, { useState } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="fn-lab" aria-label="添加或移除标签">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "移除" : "添加"}标签
      </button>
      <div className="fn-paper">
        编辑中
        <div
          style={{
            display: "grid",
            gridTemplateRows: open ? "1fr" : "0fr",
            transition: avoid ? "none" : "grid-template-rows 240ms",
            opacity: open ? 1 : 0,
            transitionProperty: avoid ? "none" : "grid-template-rows,opacity",
            transitionDuration: avoid ? "0s" : "240ms,100ms",
            transitionDelay: open ? "0s,120ms" : "65ms,0s",
          }}
          aria-hidden={!open}
        >
          <div style={{ overflow: "hidden" }}>待校对 · 第三版</div>
        </div>
        已归档
      </div>
    </section>
  );
}
