import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [font, setFont] = useState("system-ui");
  return (
    <>
      <label>
        宿主字体{" "}
        <select value={font} onChange={(e) => setFont(e.target.value)}>
          <option>system-ui</option>
          <option>Georgia</option>
          <option>monospace</option>
        </select>
      </label>
      <div className="fn-paper" style={{ fontFamily: font }}>
        <small>Archive · 2026</small>
        <p style={{ fontFamily: avoid ? "fantasy" : "inherit" }}>
          工作笔记 · Il1 O0 · 金属活字
        </p>
      </div>
    </>
  );
}
