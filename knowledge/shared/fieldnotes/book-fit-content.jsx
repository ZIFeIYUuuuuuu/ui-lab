import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [w, setW] = useState(340);
  return (
    <>
      <label>
        容器 {w}px{" "}
        <input
          type="range"
          min="180"
          max="650"
          value={w}
          onChange={(e) => setW(+e.target.value)}
        />
      </label>
      <div
        style={{
          width: w,
          maxWidth: "100%",
          overflow: "auto",
          background: "#e2e9df",
        }}
      >
        <div
          className="fn-paper"
          style={{
            width: avoid ? 480 : "100%",
            maxWidth: avoid ? "none" : "31ch",
            padding: avoid ? 36 : w < 260 ? 8 : 18,
          }}
        >
          <h3>交付地址</h3>
          <label>
            收件人 <input placeholder="输入姓名" style={{ width: "100%" }} />
          </label>
        </div>
      </div>
    </>
  );
}
