import React, { useState } from "react";
import "../../../shared/phase-two.css";
import "./styles.css";
export default function ClipContour({ layoutShift = false }) {
  const [direction, setDirection] = useState("left"),
    [shape, setShape] = useState("quad"),
    [fallback, setFallback] = useState(false),
    [on, setOn] = useState(false),
    [count, setCount] = useState(0);
  const supported = CSS.supports(
    "clip-path",
    "polygon(0 0,100% 0,100% 100%,0 100%)",
  );
  return (
    <div className="p2-clip">
      <div className="p2-controls">
        <label>
          进入方向
          <select
            aria-label="进入方向"
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
          >
            <option value="left">从左</option>
            <option value="right">从右</option>
            <option value="top">从上</option>
          </select>
        </label>
        <label>
          路径类型
          <select value={shape} onChange={(e) => setShape(e.target.value)}>
            <option value="quad">兼容四顶点</option>
            <option value="triangle">三角形：静态切换</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={fallback}
            onChange={(e) => setFallback(e.target.checked)}
          />
          静态回退
        </label>
      </div>
      <div className="p2-clip-line">
        <span>前一项</span>
        <button
          className={`p2-clip-button ${direction} ${shape} ${on ? "is-on" : ""} ${layoutShift ? "p2-layout-shift" : ""} ${fallback || !supported ? "p2-static" : ""}`}
          onClick={() => setCount((c) => c + 1)}
        >
          <span>查看作品</span>
        </button>
        <span>后一项</span>
      </div>
      <button aria-pressed={on} onClick={() => setOn((x) => !x)}>
        切换轮廓预览
      </button>
      <output className="p2-live">
        激活 {count} 次 · clip-path {supported ? "可用" : "不可用，静态回退"} ·{" "}
        {shape === "quad" ? "四点之间插值" : "顶点数量不同，不承诺连续插值"}
      </output>
    </div>
  );
}
