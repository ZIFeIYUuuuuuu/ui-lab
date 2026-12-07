import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [mode, setMode] = useState("灰稿"),
    [done, setDone] = useState(false);
  return (
    <>
      <label>
        视觉语言{" "}
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option>灰稿</option>
          <option>出版</option>
          <option>工作台</option>
        </select>
      </label>
      <div
        className="fn-paper"
        style={{
          background:
            mode === "灰稿" ? "#eee" : mode === "出版" ? "#f1e6d4" : "#e3efeb",
          fontFamily: mode === "出版" ? "Georgia,serif" : "system-ui",
          borderRadius: mode === "出版" ? 2 : 12,
        }}
      >
        <h3 style={{ color: avoid ? "#9042ab" : "inherit" }}>版面校对</h3>
        <p>检查正文与页码。</p>
        <button
          style={{
            borderRadius: avoid ? 25 : mode === "出版" ? 2 : 8,
            fontFamily: avoid ? "monospace" : "inherit",
          }}
          onClick={() => setDone(!done)}
        >
          {done ? "已保存" : mode === "出版" ? "留存校样" : "保存"}
        </button>
      </div>
    </>
  );
}
