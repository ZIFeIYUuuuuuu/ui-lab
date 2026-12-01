import React, { useState } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [hover, setHover] = useState(null),
    [result, setResult] = useState("");
  return (
    <section className="fn-lab" aria-label="在次要按钮间移动，再发布文档">
      <div className="fn-row">
        <div
          style={{ position: "relative", display: "inline-flex" }}
          onPointerLeave={() => setHover(null)}
        >
          {!avoid && hover !== null && (
            <i
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 0,
                width: "50%",
                height: "100%",
                borderRadius: 6,
                background: "#c7ddd0",
                transform: "translateX(" + hover * 100 + "%)",
                transition: "transform 120ms",
              }}
            />
          )}
          {["预览", "保存"].map((s, i) => (
            <button
              key={s}
              onPointerEnter={() => setHover(i)}
              onClick={() => setResult(s)}
              style={{
                position: "relative",
                background: avoid ? "#225747" : "transparent",
                color: avoid ? "white" : "inherit",
                width: "4em",
              }}
            >
              {s}
            </button>
          ))}
        </div>
        <button className="fn-primary" onClick={() => setResult("已发布")}>
          发布文档
        </button>
      </div>
      <output>{result}</output>
    </section>
  );
}
