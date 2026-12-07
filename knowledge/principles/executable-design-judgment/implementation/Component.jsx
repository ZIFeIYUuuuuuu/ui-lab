import React, { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import "./styles.css";

export default function RuleInterpreter({ vague = false }) {
  const [rule, set] = useState("宽度 < 320"),
    [width, resize] = useState(290);
  const match = /^宽度\s*([<>])\s*(\d+)$/.exec(rule.trim());
  const active =
    match &&
    (match[1] === "<" ? width < Number(match[2]) : width > Number(match[2]));
  return (
    <section className="fn-lab">
      <CodeMirror
        value={rule}
        onChange={set}
        aria-label="规则表达式"
        height="64px"
      />
      <label>
        页面宽度{" "}
        <input
          type="range"
          min="160"
          max="540"
          value={width}
          onChange={(e) => resize(+e.target.value)}
        />
      </label>
      <article
        style={{
          width,
          maxWidth: "100%",
          display: "grid",
          gridTemplateColumns: active && !vague ? "1fr" : "1fr 1fr",
        }}
      >
        <span>工单编号</span>
        <strong>PRESS-07</strong>
      </article>
      <output>
        {match
          ? vague
            ? "建议优化"
            : width + " px · " + (active ? "命中，单列" : "未命中，双列")
          : "表达式错误，例如 宽度 < 320"}
      </output>
    </section>
  );
}
